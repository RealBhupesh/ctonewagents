import React from 'react';
import dayjs from 'dayjs';
import { Attachment } from '../types';
import { API_BASE_URL, deleteAttachment, getDownloadUrl } from '../api/client';

interface AttachmentListProps {
  attachments: Attachment[];
  onRefresh: () => void;
}

const statusLabel: Record<Attachment['status'], string> = {
  pending_upload: 'Pending upload',
  virus_scan_pending: 'Scanning',
  available: 'Available',
  rejected: 'Rejected'
};

const AttachmentList: React.FC<AttachmentListProps> = ({ attachments, onRefresh }) => {
  const handleDownload = async (attachment: Attachment) => {
    try {
      const { downloadUrl } = await getDownloadUrl(attachment.id);
      window.open(downloadUrl, '_blank', 'noopener');
    } catch (error) {
      alert('Unable to retrieve download link.');
    }
  };

  const handleDelete = async (attachment: Attachment) => {
    if (!window.confirm(`Delete attachment ${attachment.fileName}?`)) {
      return;
    }
    try {
      await deleteAttachment(attachment.id);
      onRefresh();
    } catch (error) {
      alert('Failed to delete attachment.');
    }
  };

  const handleExportIcs = async (attachment: Attachment) => {
    try {
      const response = await fetch(`${API_BASE_URL}/attachments/${attachment.id}/ics`, {
        headers: {
          'X-User-Id': 'demo-user'
        }
      });

      if (!response.ok) {
        alert('Failed to export calendar event');
        return;
      }

      const text = await response.text();
      const blob = new Blob([text], { type: 'text/calendar' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${attachment.fileName}.ics`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('An error occurred while exporting the ICS file.');
    }
  };

  return (
    <section className="attachments">
      <header>
        <h2>Your attachments</h2>
        <span className="badge">{attachments.length}</span>
      </header>

      {attachments.length === 0 ? (
        <div className="empty">
          <p>No attachments uploaded yet.</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>File</th>
              <th>Status</th>
              <th>Uploaded</th>
              <th>Size</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {attachments.map((attachment) => (
              <tr key={attachment.id}>
                <td>
                  <div className="file-meta">
                    <strong>{attachment.fileName}</strong>
                    <small>{attachment.contentType}</small>
                  </div>
                </td>
                <td>
                  <span className={`status status--${attachment.status}`}>
                    {statusLabel[attachment.status]}
                  </span>
                  {attachment.scanResult && (
                    <small className={`scan scan--${attachment.scanResult.status}`}>
                      {attachment.scanResult.status === 'clean' && 'Clean'}
                      {attachment.scanResult.status === 'infected' && 'Infected'}
                      {attachment.scanResult.status === 'failed' && 'Scan failed'}
                    </small>
                  )}
                </td>
                <td>{dayjs(attachment.createdAt).format('MMM D, YYYY h:mm A')}</td>
                <td>{formatBytes(attachment.size)}</td>
                <td className="actions">
                  <button type="button" onClick={() => handleDownload(attachment)} disabled={attachment.status !== 'available'}>
                    Download
                  </button>
                  <button type="button" onClick={() => handleExportIcs(attachment)} disabled={attachment.status !== 'available'}>
                    ICS Export
                  </button>
                  <button type="button" className="danger" onClick={() => handleDelete(attachment)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default AttachmentList;
