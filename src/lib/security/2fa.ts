import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { encrypt, decrypt } from './encryption';

export function generateTwoFactorSecret(userEmail: string) {
  const secret = authenticator.generateSecret();
  const otpauthUrl = authenticator.keyuri(userEmail, 'SpecForge', secret);
  return { secret, otpauthUrl };
}

export async function generateQRCode(otpauthUrl: string): Promise<string> {
  return QRCode.toDataURL(otpauthUrl);
}

export function verifyTwoFactorToken(token: string, secret: string): boolean {
  return authenticator.verify({ token, secret });
}

export function encryptSecret(secret: string): string {
  return encrypt(secret);
}

export function decryptSecret(encryptedSecret: string): string {
  return decrypt(encryptedSecret);
}
