export type AttachmentStatus =
  | 'pending_upload'
  | 'virus_scan_pending'
  | 'available'
  | 'rejected';

export type VirusScanResultStatus = 'clean' | 'infected' | 'failed';

export interface VirusScanResult {
  status: VirusScanResultStatus;
  scannedAt: string;
  details?: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  storageKey: string;
  checksum?: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
  status: AttachmentStatus;
  metadata: Record<string, unknown>;
  expiresAt?: string;
  scanResult?: VirusScanResult;
}

export interface UploadRequest {
  fileName: string;
  contentType: string;
  size: number;
  metadata?: Record<string, unknown>;
}

export interface UploadUrlResponse {
  uploadUrl: string;
  attachmentId: string;
  storageKey: string;
  expiresAt: string;
}

export interface DownloadUrlResponse {
  downloadUrl: string;
  expiresAt: string;
}
