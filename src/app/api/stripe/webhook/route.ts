/**
 * POST /api/stripe/webhook
 * Handles Stripe webhook events for subscription lifecycle.
 */
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/client";
import { prisma } from "@/lib/db/prisma";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const subscriptionId = session.subscription as string;

        if (!userId || !subscriptionId) break;

        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const priceId = subscription.items.data[0]?.price.id;
        const currentPeriodEnd = new Date((subscription as any).current_period_end * 1000);

        await prisma.$transaction([
          prisma.user.update({
            where: { id: userId },
            data: { subscriptionTier: "PRO" },
          }),
          prisma.subscription.upsert({
            where: { stripeSubscriptionId: subscriptionId },
            create: {
              userId,
              stripeSubscriptionId: subscriptionId,
              plan: "PRO",
              status: "ACTIVE",
              currentPeriodEnd,
            },
            update: {
              plan: "PRO",
              status: "ACTIVE",
              currentPeriodEnd,
            },
          }),
        ]);
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.userId;
        if (!userId) break;

        const isActive = sub.status === "active" || sub.status === "trialing";
        const currentPeriodEnd = new Date((sub as any).current_period_end * 1000);

        await prisma.$transaction([
          prisma.user.update({
            where: { id: userId },
            data: { subscriptionTier: isActive ? "PRO" : "FREE" },
          }),
          prisma.subscription.updateMany({
            where: { stripeSubscriptionId: sub.id },
            data: {
              status: isActive ? "ACTIVE" : "CANCELED",
              currentPeriodEnd,
            },
          }),
        ]);
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.userId;
        if (!userId) break;

        await prisma.$transaction([
          prisma.user.update({
            where: { id: userId },
            data: { subscriptionTier: "FREE" },
          }),
          prisma.subscription.updateMany({
            where: { stripeSubscriptionId: sub.id },
            data: { status: "CANCELED" },
          }),
        ]);
        break;
      }
    }
  } catch (err) {
    console.error("Webhook handler error:", err);
    return NextResponse.json({ error: "Handler error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
