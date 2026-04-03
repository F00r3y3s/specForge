import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
// In production, this MUST be set in .env as a 64-character hex string (32 bytes)
// Example: crypto.randomBytes(32).toString('hex')
const ENCRYPTION_KEY = process.env.TOTP_ENCRYPTION_KEY || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag().toString('hex');
  
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

export function decrypt(hash: string): string {
  if (!hash.includes(':')) return hash; // Fallback if plain text was somehow stored
  const parts = hash.split(':');
  if (parts.length !== 3) throw new Error('Invalid encrypted text format');
  
  const [iv, authTag, encrypted] = parts;
  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY, 'hex'), Buffer.from(iv, 'hex'));
  
  decipher.setAuthTag(Buffer.from(authTag, 'hex'));
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
