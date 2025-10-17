export type AttachmentStatus = 'pending_upload' | 'virus_scan_pending' | 'available' | 'rejected';

export interface Attachment {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  status: AttachmentStatus;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  scanResult?: {
    status: 'clean' | 'infected' | 'failed';
    scannedAt: string;
    details?: string;
  };
}

export interface UploadUrlResponse {
  uploadUrl: string;
  attachmentId: string;
  storageKey: string;
  expiresAt: string;
}
