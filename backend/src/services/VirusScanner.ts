import { Attachment } from '../models/Attachment';
import { config } from '../config';

type ScanCallback = (attachment: Attachment, clean: boolean, message?: string) => Promise<void>;

export class VirusScanner {
  private readonly enabled: boolean;
  private readonly delayMs: number;

  constructor() {
    this.enabled = config.virusScan.enabled;
    this.delayMs = config.virusScan.simulatedDelayMs;
  }

  async enqueue(attachment: Attachment, callback: ScanCallback): Promise<void> {
    if (!this.enabled) {
      await callback(attachment, true, 'Virus scanning disabled; auto-approved');
      return;
    }

    setTimeout(async () => {
      try {
        // Placeholder logic: mark files larger than 50 MB as suspicious.
        const isClean = attachment.size < 50 * 1024 * 1024;
        const message = isClean ? 'Scan completed' : 'File flagged due to size threshold';
        await callback(attachment, isClean, message);
      } catch (error) {
        await callback(attachment, false, error instanceof Error ? error.message : 'Scan failed');
      }
    }, this.delayMs).unref?.();
  }
}
