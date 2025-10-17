export type WebhookEventType = 'attachment.created' | 'attachment.available' | 'attachment.deleted';

export interface WebhookSubscription {
  id: string;
  url: string;
  eventTypes: WebhookEventType[];
  secret: string;
  createdAt: string;
}
