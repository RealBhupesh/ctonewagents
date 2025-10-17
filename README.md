# Attachments Platform

This repository contains a lightweight reference implementation for handling file attachments with a secure upload pipeline, basic integrations, and a modern drag-and-drop web UI. It demonstrates how to:

- Issue signed upload URLs for S3-compatible storage
- Persist attachment metadata and enforce storage quotas
- Trigger placeholder virus scanning hooks and integrations
- Generate ICS calendar exports and webhook callbacks
- Provide a responsive uploader with previews, progress bars, and management tools

## Structure

```
.
├── backend      # Express + TypeScript API server
└── frontend     # React + Vite single-page app
```

## Backend

The backend exposes REST endpoints for creating, managing, and downloading attachments. It also includes stubs for virus scanning, integration webhooks, and scheduled cleanup.

Key features:

- Signed URL generation using AWS SDK v3
- Attachment metadata stored in a JSON datastore (file-backed for simplicity)
- Configurable storage and retention limits
- Audit logging to `backend/logs/audit.log`
- Background cleanup job for expired attachments
- Virus-scanning hook that can be replaced with a real scanner service
- Integration utilities for ICS generation and webhook notifications

Run the API locally:

```bash
npm install
npm run backend:dev
```

Configure the following environment variables as needed:

- `PORT` (defaults to `4000`)
- `S3_BUCKET`, `S3_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
- `MAX_ATTACHMENT_SIZE`, `TOTAL_STORAGE_LIMIT`, `ATTACHMENT_RETENTION_DAYS`
- `VIRUS_SCAN_ENABLED`, `VIRUS_SCAN_CALLBACK_URL`

## Frontend

The frontend is a Vite-powered React app featuring drag-and-drop uploads, progress indicators, previews for images, and a management table. It talks to the backend via the REST API and showcases integration stubs.

Run the UI locally:

```bash
npm install
npm run frontend:dev
```

Set the API base URL with `VITE_API_BASE_URL` if the backend is running on a non-default host.

## Notes

This project is intentionally minimal and focuses on illustrating the overall flow rather than production-hardening every aspect. Replace the virus scan and webhook stubs with integrations that suit your environment, and swap the JSON datastore for a durable database in real deployments.
