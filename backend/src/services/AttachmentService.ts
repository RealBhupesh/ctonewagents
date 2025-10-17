import dayjs from 'dayjs';
import { nanoid } from 'nanoid';
import { config } from '../config';
import {
  Attachment,
  DownloadUrlResponse,
  UploadRequest,
  UploadUrlResponse,
  VirusScanResult
} from '../models/Attachment';
import { AttachmentRepository } from '../repositories/AttachmentRepository';
import { S3StorageService } from './S3StorageService';
import { VirusScanner } from './VirusScanner';
import { AuditLogger } from '../utils/AuditLogger';
import { generateAttachmentAvailableIcs } from '../integrations/CalendarIntegration';
import { WebhookService } from '../integrations/WebhookService';
import { WebhookEventType } from '../models/WebhookSubscription';

const sanitizeFileName = (fileName: string) => fileName.replace(/[^a-zA-Z0-9_.-]/g, '_');

const STORAGE_BASE_PATH = 'attachments';

export class AttachmentService {
  constructor(
    private readonly repository = new AttachmentRepository(),
    private readonly storage = new S3StorageService(),
    private readonly virusScanner = new VirusScanner(),
    private readonly auditLogger = new AuditLogger(),
    private readonly webhookService = new WebhookService()
  ) {}

  async requestUpload(request: UploadRequest, userId: string): Promise<UploadUrlResponse> {
    if (request.size > config.storage.maxFileSizeBytes) {
      throw new Error('File exceeds maximum allowed size');
    }

    const currentUsage = await this.repository.totalStorageUsed();
    if (currentUsage + request.size > config.storage.totalStorageLimitBytes) {
      throw new Error('Storage quota exceeded');
    }

    const id = nanoid(12);
    const storageKey = `${STORAGE_BASE_PATH}/${id}/${sanitizeFileName(request.fileName)}`;

    const now = new Date().toISOString();
    const attachment: Attachment = {
      id,
      fileName: request.fileName,
      contentType: request.contentType,
      size: request.size,
      storageKey,
      checksum: undefined,
      uploadedBy: userId,
      createdAt: now,
      updatedAt: now,
      status: 'pending_upload',
      metadata: request.metadata ?? {},
      expiresAt: dayjs().add(config.retention.days, 'day').toISOString()
    };

    await this.repository.save(attachment);

    const { url, expiresAt } = await this.storage.createUploadUrl({
      key: storageKey,
      contentType: request.contentType,
      size: request.size
    });

    await this.auditLogger.record({
      event: 'attachment.upload_requested',
      actor: userId,
      attachmentId: attachment.id,
      payload: { fileName: attachment.fileName, size: attachment.size }
    });

    await this.webhookService.emit({
      type: 'attachment.created',
      attachmentId: attachment.id,
      occurredAt: new Date().toISOString(),
      data: {
        fileName: attachment.fileName,
        contentType: attachment.contentType,
        size: attachment.size
      }
    });

    return {
      uploadUrl: url,
      attachmentId: attachment.id,
      storageKey,
      expiresAt
    };
  }

  async finalizeUpload(
    id: string,
    userId: string,
    options: { checksum?: string; metadata?: Record<string, unknown> }
  ): Promise<Attachment> {
    const attachment = await this.repository.findById(id);
    if (!attachment) {
      throw new Error('Attachment not found');
    }

    if (attachment.uploadedBy !== userId) {
      throw new Error('Not authorized to finalize this attachment');
    }

    if (attachment.status !== 'pending_upload') {
      throw new Error('Attachment already finalized');
    }

    const exists = await this.storage.objectExists(attachment.storageKey);
    if (!exists) {
      throw new Error('Uploaded file not found in storage');
    }

    const updated = await this.repository.update(id, {
      status: 'virus_scan_pending',
      checksum: options.checksum ?? attachment.checksum,
      metadata: {
        ...attachment.metadata,
        ...options.metadata
      }
    });

    if (!updated) {
      throw new Error('Failed to update attachment');
    }

    await this.auditLogger.record({
      event: 'attachment.finalized',
      actor: userId,
      attachmentId: id
    });

    await this.enqueueVirusScan(updated);

    return updated;
  }

  async list(userId?: string): Promise<Attachment[]> {
    const attachments = await this.repository.list();
    if (!userId) {
      return attachments;
    }

    return attachments.filter((attachment) => attachment.uploadedBy === userId);
  }

  async updateMetadata(id: string, userId: string, metadata: Record<string, unknown>): Promise<Attachment> {
    const attachment = await this.repository.findById(id);
    if (!attachment) {
      throw new Error('Attachment not found');
    }

    if (attachment.uploadedBy !== userId) {
      throw new Error('Not authorized to update metadata for this attachment');
    }

    const updated = await this.repository.update(id, {
      metadata: {
        ...attachment.metadata,
        ...metadata
      }
    });

    if (!updated) {
      throw new Error('Failed to update attachment metadata');
    }

    await this.auditLogger.record({
      event: 'attachment.metadata_updated',
      actor: userId,
      attachmentId: id,
      payload: metadata
    });

    return updated;
  }

  async delete(id: string, userId: string): Promise<void> {
    const attachment = await this.repository.findById(id);
    if (!attachment) {
      throw new Error('Attachment not found');
    }

    if (attachment.uploadedBy !== userId) {
      throw new Error('Not authorized to delete this attachment');
    }

    await this.repository.delete(id);

    await this.auditLogger.record({
      event: 'attachment.deleted',
      actor: userId,
      attachmentId: id
    });

    await this.webhookService.emit({
      type: 'attachment.deleted',
      attachmentId: id,
      occurredAt: new Date().toISOString(),
      data: {
        fileName: attachment.fileName,
        contentType: attachment.contentType
      }
    });
  }

  async getDownloadUrl(id: string, userId: string): Promise<DownloadUrlResponse> {
    const attachment = await this.repository.findById(id);
    if (!attachment) {
      throw new Error('Attachment not found');
    }

    if (attachment.uploadedBy !== userId) {
      throw new Error('Not authorized to download this attachment');
    }

    if (attachment.status !== 'available') {
      throw new Error('Attachment is not ready for download');
    }

    const { url, expiresAt } = await this.storage.createDownloadUrl(attachment.storageKey);

    await this.auditLogger.record({
      event: 'attachment.download_requested',
      actor: userId,
      attachmentId: id
    });

    return {
      downloadUrl: url,
      expiresAt
    };
  }

  async generateIcs(id: string, userId: string): Promise<string> {
    const attachment = await this.repository.findById(id);
    if (!attachment) {
      throw new Error('Attachment not found');
    }

    if (attachment.uploadedBy !== userId) {
      throw new Error('Not authorized to export this attachment');
    }

    if (attachment.status !== 'available') {
      throw new Error('Attachment is not ready for calendar export');
    }

    return generateAttachmentAvailableIcs(attachment);
  }

  async runCleanup(referenceDate = new Date()): Promise<number> {
    const expired = await this.repository.findExpired(referenceDate);
    let removed = 0;

    for (const attachment of expired) {
      const deleted = await this.repository.delete(attachment.id);
      if (deleted) {
        removed += 1;
        await this.auditLogger.record({
          event: 'attachment.cleanup_deleted',
          actor: 'system',
          attachmentId: attachment.id
        });
      }
    }

    return removed;
  }

  private async enqueueVirusScan(attachment: Attachment): Promise<void> {
    await this.virusScanner.enqueue(attachment, async (item, clean, message) => {
      const scanResult: VirusScanResult = {
        status: clean ? 'clean' : 'infected',
        scannedAt: new Date().toISOString(),
        details: message
      };

      const status = clean ? 'available' : 'rejected';
      const updated = await this.repository.update(item.id, {
        status,
        scanResult,
        updatedAt: new Date().toISOString()
      });

      if (updated?.status === 'available') {
        await this.webhookService.emit({
          type: 'attachment.available',
          attachmentId: updated.id,
          occurredAt: new Date().toISOString(),
          data: {
            fileName: updated.fileName,
            contentType: updated.contentType,
            size: updated.size
          }
        });
      }
    });
  }
}
