import { promises as fs } from 'fs';
import path from 'path';
import { Attachment } from '../models/Attachment';

const DATA_FILE_PATH = path.resolve(process.cwd(), 'backend/data/attachments.json');

export class AttachmentRepository {
  private queue: Promise<void> = Promise.resolve();

  private async ensureDataFile(): Promise<void> {
    try {
      await fs.access(DATA_FILE_PATH);
    } catch (error) {
      await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
      await fs.writeFile(DATA_FILE_PATH, '[]', 'utf-8');
    }
  }

  private async readAll(): Promise<Attachment[]> {
    await this.ensureDataFile();
    const content = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    if (!content.trim()) {
      return [];
    }

    try {
      return JSON.parse(content) as Attachment[];
    } catch (error) {
      throw new Error('Failed to parse attachments datastore');
    }
  }

  private async writeAll(attachments: Attachment[]): Promise<void> {
    await this.ensureDataFile();
    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(attachments, null, 2), 'utf-8');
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

  async list(): Promise<Attachment[]> {
    return this.withLock(() => this.readAll());
  }

  async findById(id: string): Promise<Attachment | undefined> {
    return this.withLock(async () => {
      const attachments = await this.readAll();
      return attachments.find((item) => item.id === id);
    });
  }

  async save(attachment: Attachment): Promise<void> {
    await this.withLock(async () => {
      const attachments = await this.readAll();
      attachments.push(attachment);
      await this.writeAll(attachments);
    });
  }

  async update(id: string, update: Partial<Attachment>): Promise<Attachment | undefined> {
    return this.withLock(async () => {
      const attachments = await this.readAll();
      const index = attachments.findIndex((item) => item.id === id);
      if (index === -1) {
        return undefined;
      }

      const updated: Attachment = {
        ...attachments[index],
        ...update,
        updatedAt: new Date().toISOString()
      };

      attachments[index] = updated;
      await this.writeAll(attachments);
      return updated;
    });
  }

  async delete(id: string): Promise<boolean> {
    return this.withLock(async () => {
      const attachments = await this.readAll();
      const initialLength = attachments.length;
      const filtered = attachments.filter((item) => item.id !== id);
      await this.writeAll(filtered);
      return filtered.length !== initialLength;
    });
  }

  async totalStorageUsed(): Promise<number> {
    return this.withLock(async () => {
      const attachments = await this.readAll();
      return attachments
        .filter((attachment) => attachment.status !== 'rejected')
        .reduce((total, attachment) => total + attachment.size, 0);
    });
  }

  async findExpired(referenceDate: Date): Promise<Attachment[]> {
    return this.withLock(async () => {
      const attachments = await this.readAll();
      return attachments.filter((attachment) => {
        if (attachment.expiresAt) {
          return new Date(attachment.expiresAt) <= referenceDate;
        }
        return false;
      });
    });
  }
}
