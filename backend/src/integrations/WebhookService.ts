import crypto from 'crypto';
import { config } from '../config';
import { WebhookEventType, WebhookSubscription } from '../models/WebhookSubscription';
import { WebhookRepository } from '../repositories/WebhookRepository';

interface WebhookEventPayload {
  type: WebhookEventType;
  attachmentId: string;
  occurredAt: string;
  data: Record<string, unknown>;
}

export class WebhookService {
  constructor(private readonly repository = new WebhookRepository()) {}

  async list(): Promise<WebhookSubscription[]> {
    return this.repository.list();
  }

  async register(url: string, eventTypes: WebhookEventType[], secret?: string): Promise<WebhookSubscription> {
    const subscription: WebhookSubscription = {
      id: crypto.randomUUID(),
      url,
      eventTypes,
      secret: secret ?? config.webhooks.signingSecret,
      createdAt: new Date().toISOString()
    };

    await this.repository.save(subscription);
    return subscription;
  }

  async delete(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }

  async emit(event: WebhookEventPayload): Promise<void> {
    const subscriptions = await this.repository.list();
    const targets = subscriptions.filter((subscription) => subscription.eventTypes.includes(event.type));

    await Promise.all(
      targets.map(async (subscription) => {
        const body = JSON.stringify(event);
        const signature = this.signBody(body, subscription.secret);
        try {
          await fetch(subscription.url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Webhook-Signature': signature
            },
            body
          });
        } catch (error) {
          console.warn(`Failed to emit webhook to ${subscription.url}:`, error);
        }
      })
    );
  }

  private signBody(body: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(body).digest('hex');
  }
}
