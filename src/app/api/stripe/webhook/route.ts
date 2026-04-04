import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import { prisma } from '@/lib/db/prisma';
import { auditLog } from '@/lib/security/audit';
import type Stripe from 'stripe';

// CRITICAL: Disable Next.js body parsing - Stripe needs the raw request body
export const runtime = 'nodejs';

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const solutionId = session.metadata?.solutionId;
        const buyerId = session.metadata?.buyerId;
        const expertId = session.metadata?.expertId;

        if (!solutionId || !buyerId || !expertId) {
          console.error('Missing metadata in checkout.session.completed event');
          break;
        }

        // Idempotency: check if we already processed this event
        const existing = await prisma.transaction.findFirst({
          where: { stripeEventId: event.id }
        });

        if (existing) {
          console.log(`Idempotency: event ${event.id} already processed`);
          break;
        }

        // Atomic state transition using transaction
        await prisma.$transaction(async (tx) => {
          // Mark solution as PAID
          await tx.solution.update({
            where: { id: solutionId },
            data: { status: 'PAID' }
          });

          // Create the Transaction record
          await tx.transaction.create({
            data: {
              solutionId,
              buyerId,
              expertId,
              amount: (session.amount_total ?? 0) / 100,
              platformFee: (session.amount_total ?? 0) / 100 * 0.20,
              currency: session.currency ?? 'usd',
              status: 'COMPLETED',
              stripePaymentId: session.payment_intent as string,
              stripeEventId: event.id,
            }
          });
        });

        await auditLog({
          action: 'PAYMENT_COMPLETED',
          userId: buyerId,
          targetType: 'SOLUTION',
          targetId: solutionId,
          metadata: JSON.stringify({ stripeEventId: event.id, amount: (session.amount_total ?? 0) / 100 })
        });

        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        const solutionId = session.metadata?.solutionId;

        if (solutionId) {
          // Roll back to AGREED state so buyer can retry
          await prisma.solution.update({
            where: { id: solutionId },
            data: { status: 'AGREED' }
          });

          await auditLog({
            action: 'PAYMENT_EXPIRED',
            targetType: 'SOLUTION',
            targetId: solutionId,
          });
        }
        break;
      }

      case 'account.updated': {
        // Stripe Connect — expert account was updated/verified
        const account = event.data.object as Stripe.Account;
        if (account.charges_enabled) {
          const user = await prisma.user.findFirst({
            where: { stripeAccountId: account.id }
          });

          if (user) {
            await auditLog({
              action: 'STRIPE_CONNECT_VERIFIED',
              userId: user.id,
              targetType: 'USER',
              targetId: user.id,
            });
          }
        }
        break;
      }

      default:
        // Unhandled event types — silently acknowledge
        console.log(`Unhandled Stripe event: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook handler error:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
