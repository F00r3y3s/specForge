'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function SecuritySettingsClient({ initialEnabled }: { initialEnabled: boolean }) {
  const [isEnabled, setIsEnabled] = useState(initialEnabled);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const startSetup = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/2fa/setup', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setQrCodeUrl(data.qrCodeUrl);
      setIsSettingUp(true);
    } catch (err: any) {
      toast.error(err.message || 'Failed to start setup');
    } finally {
      setIsLoading(false);
    }
  };

  const verifySetup = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: verificationCode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setIsEnabled(true);
      setIsSettingUp(false);
      setVerificationCode('');
      toast.success('2FA enabled successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const disable2FA = async () => {
    if (!verificationCode) {
      toast.error('Please enter a 6-digit code to disable 2FA');
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await fetch('/api/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: verificationCode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setIsEnabled(false);
      setVerificationCode('');
      toast.success('2FA has been disabled');
    } catch (err: any) {
      toast.error(err.message || 'Failed to disable 2FA');
    } finally {
      setIsLoading(false);
    }
  };

  if (isEnabled) {
    return (
      <div className="space-y-6">
        <div className="p-4 bg-green-500/10 text-green-600 rounded-md border border-green-500/20">
          <p className="font-semibold text-lg flex items-center gap-2">✓ Two-factor authentication is active</p>
        </div>
        
        <div className="pt-4 border-t">
          <h3 className="font-medium mb-4">To disable 2FA, enter a code from your authenticator app:</h3>
          <div className="flex items-center gap-4 max-w-sm">
            <Input 
              value={verificationCode} 
              onChange={(e) => setVerificationCode(e.target.value)} 
              placeholder="000000"
              maxLength={6}
            />
            <Button onClick={disable2FA} variant="destructive" disabled={isLoading}>
              {isLoading ? 'Disabling...' : 'Disable 2FA'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isSettingUp) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col items-center p-6 border rounded-md">
          <h3 className="font-semibold mb-2">1. Scan this QR Code</h3>
          <p className="text-sm text-muted-foreground mb-4 text-center">
            Open your authenticator app (Google Authenticator, Authy, etc.) and scan the code below.
          </p>
          {qrCodeUrl && (
            <img src={qrCodeUrl} alt="2FA QR Code" className="w-48 h-48 border rounded-md p-2 bg-white" />
          )}
        </div>
        
        <div className="space-y-4">
          <h3 className="font-semibold">2. Enter Verification Code</h3>
          <div className="flex gap-4">
            <Input 
              value={verificationCode} 
              onChange={(e) => setVerificationCode(e.target.value)} 
              placeholder="000000" 
              className="max-w-[200px]"
              maxLength={6}
            />
            <Button onClick={verifySetup} disabled={isLoading || verificationCode.length < 6}>
              {isLoading ? 'Verifying...' : 'Verify & Enable'}
            </Button>
          </div>
        </div>
        
        <Button variant="ghost" onClick={() => setIsSettingUp(false)} className="w-full">
          Cancel Setup
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Button onClick={startSetup} disabled={isLoading}>
        {isLoading ? 'Loading...' : 'Set up Two-Factor Authentication'}
      </Button>
    </div>
  );
}
