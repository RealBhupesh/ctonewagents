import { S3Client, HeadObjectCommand } from '@aws-sdk/client-s3';
import { PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from '../config';

export interface SignedUrlOptions {
  key: string;
  contentType: string;
  size: number;
  checksum?: string;
}

export interface SignedUrlResult {
  url: string;
  expiresAt: string;
}

export class S3StorageService {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly expiresIn: number;

  private readonly stubMode: boolean;

  constructor() {
    this.bucket = config.storage.bucket;
    this.expiresIn = config.storage.presignExpiresInSeconds;
    this.stubMode = !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY;
    this.client = new S3Client({
      region: config.storage.region,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true' || undefined,
      endpoint: process.env.S3_ENDPOINT,
      credentials: this.stubMode
        ? {
            accessKeyId: 'stub-access-key',
            secretAccessKey: 'stub-secret-key'
          }
        : undefined
    });
  }

  async createUploadUrl(options: SignedUrlOptions): Promise<SignedUrlResult> {
    if (this.stubMode) {
      return this.createStubUrl(options.key, 'upload');
    }

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: options.key,
      ContentType: options.contentType,
      ContentLength: options.size,
      ChecksumSHA256: options.checksum
    });

    const url = await getSignedUrl(this.client, command, { expiresIn: this.expiresIn });
    const expiresAt = new Date(Date.now() + this.expiresIn * 1000).toISOString();
    return { url, expiresAt };
  }

  async createDownloadUrl(key: string): Promise<SignedUrlResult> {
    if (this.stubMode) {
      return this.createStubUrl(key, 'download');
    }

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key
    });

    const url = await getSignedUrl(this.client, command, { expiresIn: this.expiresIn });
    const expiresAt = new Date(Date.now() + this.expiresIn * 1000).toISOString();
    return { url, expiresAt };
  }

  async objectExists(key: string): Promise<boolean> {
    if (this.stubMode) {
      return true;
    }

    try {
      await this.client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key
        })
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  private createStubUrl(key: string, action: 'upload' | 'download'): SignedUrlResult {
    const expiresAt = new Date(Date.now() + this.expiresIn * 1000).toISOString();
    const url = `https://stub-storage.local/${encodeURIComponent(key)}?action=${action}`;
    return { url, expiresAt };
  }
}
