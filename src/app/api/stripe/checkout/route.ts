import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import { auth } from '@/auth';
import { prisma } from '@/lib/db/prisma';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { solutionId } = await req.json();
    if (!solutionId) return NextResponse.json({ error: 'Solution ID required' }, { status: 400 });

    const solution = await prisma.solution.findUnique({
      where: { id: solutionId },
      include: { problem: true, author: true }
    });

    if (!solution || solution.problem.authorId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized or not found' }, { status: 403 });
    }

    if (solution.status !== 'AGREED') {
      return NextResponse.json({ error: 'Solution must be AGREED upon before checkout' }, { status: 400 });
    }

    if (!solution.price || solution.isFree) {
      return NextResponse.json({ error: 'Solution is marked as free' }, { status: 400 });
    }

    const expert = solution.author;
    if (!expert.stripeAccountId) {
      return NextResponse.json({ error: 'Expert has not linked their payout account.' }, { status: 400 });
    }

    // Platform fee (20%)
    const platformFee = Math.round((solution.price * 100) * 0.20);
    const amountInCents = Math.round(solution.price * 100);

    const host = req.headers.get('host') ?? 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';

    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Solution for: ${solution.problem.title.substring(0, 50)}...`,
              description: `Provided by PetroHub Certified Expert`,
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      payment_intent_data: {
        application_fee_amount: platformFee,
        transfer_data: {
          destination: expert.stripeAccountId,
        },
      },
      client_reference_id: solution.id,
      metadata: {
        solutionId: solution.id,
        buyerId: session.user.id,
        expertId: expert.id
      },
      success_url: `${protocol}://${host}/posts/${solution.problemId}?purchase=success`,
      cancel_url: `${protocol}://${host}/posts/${solution.problemId}?purchase=canceled`,
    });

    // Update status to pending
    await prisma.solution.update({
      where: { id: solution.id },
      data: { status: 'PAYMENT_PENDING' }
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error('Stripe Checkout Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
