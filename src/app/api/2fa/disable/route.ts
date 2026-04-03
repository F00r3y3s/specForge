import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/db/prisma';
import { verifyTwoFactorToken, decryptSecret } from '@/lib/security/2fa';
import { auditLog } from '@/lib/security/audit';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { code } = await req.json();
    if (!code) return NextResponse.json({ error: 'Code is required' }, { status: 400 });

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { twoFactorSecret: true, twoFactorEnabled: true }
    });

    if (!user?.twoFactorEnabled || !user?.twoFactorSecret) {
      return NextResponse.json({ error: '2FA is not enabled' }, { status: 400 });
    }

    const secret = decryptSecret(user.twoFactorSecret);
    const isValid = verifyTwoFactorToken(code, secret);

    if (!isValid) {
      await auditLog({
        action: '2FA_DISABLE_FAILED',
        userId: session.user.id,
      });
      return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { 
        twoFactorEnabled: false,
        twoFactorSecret: null 
      }
    });

    await auditLog({
      action: '2FA_DISABLED',
      userId: session.user.id,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error disabling 2FA:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
