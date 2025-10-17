import { AttachmentService } from '../services/AttachmentService';

const DEFAULT_INTERVAL_MS = 1000 * 60 * 60 * 6; // every 6 hours

export class CleanupJob {
  private timer?: NodeJS.Timeout;

  constructor(private readonly attachmentService = new AttachmentService()) {}

  start(): void {
    this.stop();
    this.timer = setInterval(async () => {
      try {
        const removed = await this.attachmentService.runCleanup();
        if (removed > 0) {
          console.info(`[CleanupJob] Removed ${removed} expired attachments`);
        }
      } catch (error) {
        console.error('[CleanupJob] Failed to run cleanup job', error);
      }
    }, DEFAULT_INTERVAL_MS);

    this.timer.unref?.();
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }
}
