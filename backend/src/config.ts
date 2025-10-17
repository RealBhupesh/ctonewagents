import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const resolveFromProject = (relativePath: string) =>
  path.resolve(process.cwd(), relativePath);

export const config = {
  port: parseInt(process.env.PORT ?? '4000', 10),
  storage: {
    bucket: process.env.S3_BUCKET ?? 'attachments-demo-bucket',
    region: process.env.S3_REGION ?? 'us-east-1',
    presignExpiresInSeconds: parseInt(process.env.S3_SIGNED_URL_TTL ?? '900', 10),
    maxFileSizeBytes: parseInt(process.env.MAX_ATTACHMENT_SIZE ?? `${10 * 1024 * 1024}`, 10), // 10 MB
    totalStorageLimitBytes: parseInt(process.env.TOTAL_STORAGE_LIMIT ?? `${5 * 1024 * 1024 * 1024}`, 10) // 5 GB
  },
  virusScan: {
    enabled: process.env.VIRUS_SCAN_ENABLED !== 'false',
    callbackUrl: process.env.VIRUS_SCAN_CALLBACK_URL ?? '',
    simulatedDelayMs: parseInt(process.env.VIRUS_SCAN_DELAY_MS ?? '1500', 10)
  },
  retention: {
    days: parseInt(process.env.ATTACHMENT_RETENTION_DAYS ?? '30', 10)
  },
  auditLog: {
    path: process.env.AUDIT_LOG_PATH
      ? resolveFromProject(process.env.AUDIT_LOG_PATH)
      : resolveFromProject('backend/logs/audit.log')
  },
  webhooks: {
    signingSecret: process.env.WEBHOOK_SIGNING_SECRET ?? 'change-me'
  }
};
