import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/db/prisma';
import { generateTwoFactorSecret, encryptSecret, generateQRCode } from '@/lib/security/2fa';
import { auditLog } from '@/lib/security/audit';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || !session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { secret, otpauthUrl } = generateTwoFactorSecret(session.user.email);
    const encryptedSecret = encryptSecret(secret);

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        twoFactorSecret: encryptedSecret,
        twoFactorEnabled: false // Not enabled until verified
      }
    });

    const qrCodeUrl = await generateQRCode(otpauthUrl);
    
    await auditLog({
      action: '2FA_SETUP_INITIATED',
      userId: session.user.id,
    });

    return NextResponse.json({ qrCodeUrl });
  } catch (error) {
    console.error('Error setting up 2FA:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
