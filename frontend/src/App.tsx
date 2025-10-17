import React, { useEffect, useMemo, useState } from 'react';
import AttachmentUploader from './components/AttachmentUploader';
import AttachmentList from './components/AttachmentList';
import IntegrationsPanel from './components/IntegrationsPanel';
import { listAttachments } from './api/client';
import { Attachment } from './types';

const App: React.FC = () => {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAttachments = async () => {
    setIsLoading(true);
    try {
      const response = await listAttachments();
      setAttachments(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load attachments');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadAttachments();
  }, []);

  const onUploadComplete = (attachment: Attachment) => {
    setAttachments((current) => {
      const existing = current.find((item) => item.id === attachment.id);
      if (existing) {
        return current.map((item) => (item.id === attachment.id ? attachment : item));
      }
      return [attachment, ...current];
    });
  };

  const stats = useMemo(() => {
    const totalSize = attachments.reduce((acc, attachment) => acc + attachment.size, 0);
    const available = attachments.filter((attachment) => attachment.status === 'available').length;
    return {
      totalCount: attachments.length,
      totalSize,
      available
    };
  }, [attachments]);

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1>Attachments Control Center</h1>
          <p>Securely upload, manage, and distribute files with full auditing and integrations.</p>
        </div>
        <section className="stats">
          <div>
            <span>Total files</span>
            <strong>{stats.totalCount}</strong>
          </div>
          <div>
            <span>Available</span>
            <strong>{stats.available}</strong>
          </div>
          <div>
            <span>Storage used</span>
            <strong>{formatBytes(stats.totalSize)}</strong>
          </div>
        </section>
      </header>

      <main>
        <AttachmentUploader onUploadComplete={onUploadComplete} />
        {error && <p className="error">{error}</p>}
        {isLoading ? (
          <p>Loading attachments…</p>
        ) : (
          <AttachmentList attachments={attachments} onRefresh={loadAttachments} />
        )}
        <IntegrationsPanel />
      </main>

      <footer>
        <p>Signed uploads, virus scanning, calendar sync, webhooks, and audit-ready logging.</p>
      </footer>
    </div>
  );
};

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default App;
