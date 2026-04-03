import { inngest } from '../inngest/client';

export type AuditEvent = {
  action: string;
  userId?: string | null;
  targetType?: string | null;
  targetId?: string | null;
  metadata?: string | null; // JSON
  ipAddress?: string | null;
  userAgent?: string | null;
};

export async function auditLog(event: AuditEvent) {
  await inngest.send({
    name: 'audit.log',
    data: event
  });
}
