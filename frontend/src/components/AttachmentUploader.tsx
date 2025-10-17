import React, { useCallback, useRef, useState } from 'react';
import clsx from 'clsx';
import { Attachment } from '../types';
import { finalizeUpload, requestUploadUrl } from '../api/client';

interface AttachmentUploaderProps {
  onUploadComplete: (attachment: Attachment) => void;
}

interface UploadingFileState {
  file: File;
  status: 'idle' | 'uploading' | 'scanning' | 'done' | 'error';
  progress: number;
  attachmentId?: string;
  error?: string;
  previewUrl?: string;
}

const humanFileSize = (size: number) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const AttachmentUploader: React.FC<AttachmentUploaderProps> = ({ onUploadComplete }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<UploadingFileState[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const reset = () => {
    setItems([]);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const updateItem = (file: File, patch: Partial<UploadingFileState>) => {
    setItems((current) =>
      current.map((item) => (item.file === file ? { ...item, ...patch } : item))
    );
  };

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      const prepared = fileArray.map<UploadingFileState>((file) => ({
        file,
        status: 'idle',
        progress: 0,
        previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
      }));
      setItems(prepared);

      for (const item of prepared) {
        try {
          await processFile(item.file);
        } catch (error) {
          updateItem(item.file, {
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown upload error'
          });
        }
      }
    },
    []
  );

  const processFile = async (file: File) => {
    updateItem(file, { status: 'uploading', progress: 0 });

    const uploadUrl = await requestUploadUrl(file, {
      label: 'Uploaded via UI'
    });

    updateItem(file, { attachmentId: uploadUrl.attachmentId });

    await uploadToSignedUrl(uploadUrl.uploadUrl, file, (progress) => {
      updateItem(file, { progress });
    });

    updateItem(file, { status: 'scanning', progress: 100 });

    const checksum = await computeChecksum(file);
    const attachment = await finalizeUpload(uploadUrl.attachmentId, {
      checksum,
      metadata: {
        originalName: file.name,
        note: 'Uploaded through browser'
      }
    });

    updateItem(file, { status: 'done', progress: 100 });
    onUploadComplete(attachment);
  };

  const onInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      handleFiles(event.target.files);
    }
  };

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files?.length) {
      handleFiles(event.dataTransfer.files);
    }
  };

  return (
    <section className="uploader">
      <header>
        <div>
          <h2>Upload attachments</h2>
          <p>Drag and drop files or browse from your computer. Files are scanned automatically.</p>
        </div>
        <button type="button" className="secondary" onClick={reset}>
          Reset
        </button>
      </header>

      <div
        className={clsx('dropzone', { dragging: isDragging })}
        onDragOver={(event) => {
          event.preventDefault();
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragging(false);
        }}
        onDrop={onDrop}
        role="presentation"
      >
        <div className="dropzone__content">
          <p>Drop files here</p>
          <span>or</span>
          <button type="button" onClick={() => inputRef.current?.click()}>
            Browse files
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={onInputChange}
          style={{ display: 'none' }}
        />
      </div>

      {items.length > 0 && (
        <div className="queue">
          {items.map((item) => (
            <article key={item.file.name} className="queue__item">
              {item.previewUrl ? (
                <img className="queue__thumb" src={item.previewUrl} alt="Preview" />
              ) : (
                <div className="queue__thumb queue__thumb--placeholder">{item.file.type || 'File'}</div>
              )}
              <div className="queue__meta">
                <h3>{item.file.name}</h3>
                <p>{humanFileSize(item.file.size)}</p>
                <div className="progress">
                  <div className="progress__bar" style={{ width: `${item.progress}%` }} />
                </div>
                <p className="queue__status">
                  {item.status === 'uploading' && 'Uploading...'}
                  {item.status === 'scanning' && 'Processing and scanning...'}
                  {item.status === 'done' && 'Uploaded successfully'}
                  {item.status === 'error' && `Error: ${item.error}`}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

const uploadToSignedUrl = (url: string, file: File, onProgress: (value: number) => void) => {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url, true);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentage = Math.round((event.loaded / event.total) * 100);
        onProgress(percentage);
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(file);
  });
};

const computeChecksum = async (file: File) => {
  const buffer = await file.arrayBuffer();
  const hash = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hash))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('');
};

export default AttachmentUploader;
