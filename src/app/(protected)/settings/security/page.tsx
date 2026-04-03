import { auth } from '@/auth';
import { prisma } from '@/lib/db/prisma';
import SecuritySettingsClient from './SecuritySettingsClient';

export default async function SecuritySettingsPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { twoFactorEnabled: true }
  });

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">Security Settings</h1>
      
      <div className="bg-card border rounded-lg p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Two-Factor Authentication (2FA)</h2>
        <p className="text-muted-foreground mb-6">
          Add an extra layer of security to your account. This is required if you wish to provide Paid Solutions on the Marketplace.
        </p>
        
        <SecuritySettingsClient initialEnabled={user?.twoFactorEnabled || false} />
      </div>
    </div>
  );
}
