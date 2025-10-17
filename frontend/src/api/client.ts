import type { Attachment, UploadUrlResponse } from '../types';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api';
const USER_ID_HEADER = 'demo-user';

const withUserHeaders = (init?: RequestInit): RequestInit => ({
  ...(init ?? {}),
  headers: {
    'Content-Type': 'application/json',
    'X-User-Id': USER_ID_HEADER,
    ...(init?.headers ?? {})
  }
});

export const requestUploadUrl = async (file: File, metadata?: Record<string, unknown>): Promise<UploadUrlResponse> => {
  const response = await fetch(`${API_BASE_URL}/attachments/signed-url`, {
    method: 'POST',
    ...withUserHeaders({
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        size: file.size,
        metadata
      })
    })
  });

  if (!response.ok) {
    throw new Error('Failed to request upload URL');
  }

  return response.json();
};

export const finalizeUpload = async (
  attachmentId: string,
  payload: { checksum?: string; metadata?: Record<string, unknown> }
): Promise<Attachment> => {
  const response = await fetch(`${API_BASE_URL}/attachments/${attachmentId}/finalize`, {
    method: 'POST',
    ...withUserHeaders({
      body: JSON.stringify(payload)
    })
  });

  if (!response.ok) {
    throw new Error('Failed to finalize upload');
  }

  return response.json();
};

export const listAttachments = async (): Promise<Attachment[]> => {
  const response = await fetch(`${API_BASE_URL}/attachments`, {
    ...withUserHeaders()
  });

  if (!response.ok) {
    throw new Error('Failed to fetch attachments');
  }

  return response.json();
};

export const getDownloadUrl = async (attachmentId: string): Promise<{ downloadUrl: string }> => {
  const response = await fetch(`${API_BASE_URL}/attachments/${attachmentId}/download`, {
    ...withUserHeaders()
  });

  if (!response.ok) {
    throw new Error('Failed to get download URL');
  }

  return response.json();
};

export const deleteAttachment = async (attachmentId: string): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/attachments/${attachmentId}`, {
    method: 'DELETE',
    ...withUserHeaders()
  });

  if (!response.ok) {
    throw new Error('Failed to delete attachment');
  }
};

export const fetchWebhookSubscriptions = async () => {
  const response = await fetch(`${API_BASE_URL}/integrations/webhooks`);
  if (!response.ok) {
    throw new Error('Failed to load webhooks');
  }
  return response.json();
};

export const registerWebhook = async (payload: { url: string; eventTypes: string[]; secret?: string }) => {
  const response = await fetch(`${API_BASE_URL}/integrations/webhooks`, {
    method: 'POST',
    ...withUserHeaders({
      body: JSON.stringify(payload)
    })
  });
  if (!response.ok) {
    throw new Error('Failed to register webhook');
  }
  return response.json();
};

export const removeWebhook = async (id: string) => {
  const response = await fetch(`${API_BASE_URL}/integrations/webhooks/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) {
    throw new Error('Failed to delete webhook');
  }
};
