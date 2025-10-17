import { promises as fs } from 'fs';
import path from 'path';
import { config } from '../config';

export interface AuditLogEntry {
  event: string;
  actor: string;
  attachmentId?: string;
  payload?: unknown;
  timestamp: string;
}

export class AuditLogger {
  private readonly logPath: string;

  constructor() {
    this.logPath = config.auditLog.path;
  }

  async record(entry: Omit<AuditLogEntry, 'timestamp'>): Promise<void> {
    const logEntry: AuditLogEntry = {
      ...entry,
      timestamp: new Date().toISOString()
    };

    const directory = path.dirname(this.logPath);
    await fs.mkdir(directory, { recursive: true });
    await fs.appendFile(this.logPath, `${JSON.stringify(logEntry)}\n`, 'utf-8');
  }
}
