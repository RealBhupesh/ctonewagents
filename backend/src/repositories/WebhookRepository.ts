import { promises as fs } from 'fs';
import path from 'path';
import { WebhookSubscription } from '../models/WebhookSubscription';

const DATA_FILE_PATH = path.resolve(process.cwd(), 'backend/data/webhooks.json');

export class WebhookRepository {
  private queue: Promise<void> = Promise.resolve();

  private async ensureDataFile(): Promise<void> {
    try {
      await fs.access(DATA_FILE_PATH);
    } catch (error) {
      await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
      await fs.writeFile(DATA_FILE_PATH, '[]', 'utf-8');
    }
  }

  private async readAll(): Promise<WebhookSubscription[]> {
    await this.ensureDataFile();
    const content = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    if (!content.trim()) {
      return [];
    }

    try {
      return JSON.parse(content) as WebhookSubscription[];
    } catch (error) {
      throw new Error('Failed to parse webhooks datastore');
    }
  }

  private async writeAll(subscriptions: WebhookSubscription[]): Promise<void> {
    await this.ensureDataFile();
    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(subscriptions, null, 2), 'utf-8');
  }

  private async withLock<T>(operation: () => Promise<T>): Promise<T> {
    let result: T;
    let capturedError: unknown;

    this.queue = this.queue.then(async () => {
      try {
        result = await operation();
      } catch (error) {
        capturedError = error;
      }
    });

    await this.queue;

    if (capturedError) {
      throw capturedError;
    }

    return result!;
  }

  async list(): Promise<WebhookSubscription[]> {
    return this.withLock(() => this.readAll());
  }

  async save(subscription: WebhookSubscription): Promise<void> {
    await this.withLock(async () => {
      const subscriptions = await this.readAll();
      subscriptions.push(subscription);
      await this.writeAll(subscriptions);
    });
  }

  async delete(id: string): Promise<boolean> {
    return this.withLock(async () => {
      const subscriptions = await this.readAll();
      const filtered = subscriptions.filter((item) => item.id !== id);
      await this.writeAll(filtered);
      return filtered.length !== subscriptions.length;
    });
  }
}
