import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import { auth } from '@/auth';
import { prisma } from '@/lib/db/prisma';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    let accountId = user.stripeAccountId;
    
    // Create an Express Connect Account for the expert if they don't have one
    if (!accountId) {
      const account = await stripe.accounts.create({
        type: 'express',
        email: user.email ?? undefined,
        capabilities: {
          transfers: { requested: true },
        },
      });
      accountId = account.id;
      
      await prisma.user.update({
        where: { id: user.id },
        data: { stripeAccountId: accountId }
      });
    }

    const host = req.headers.get('host') ?? 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${protocol}://${host}/settings/payouts?refresh=true`,
      return_url: `${protocol}://${host}/settings/payouts?success=true`,
      type: 'account_onboarding',
    });

    return NextResponse.json({ url: accountLink.url });
  } catch (error) {
    console.error('Stripe Connect Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
