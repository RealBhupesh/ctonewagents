import { Router } from 'express';
import { z } from 'zod';
import { AttachmentService } from '../services/AttachmentService';
import { RequestWithUser } from '../middleware/userContext';

const router = Router();
const attachmentService = new AttachmentService();

const uploadRequestSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
  size: z.number().positive(),
  metadata: z.record(z.any()).optional()
});

router.post('/attachments/signed-url', async (req, res, next) => {
  try {
    const payload = uploadRequestSchema.parse(req.body);
    const { userId } = req as RequestWithUser;
    const response = await attachmentService.requestUpload(payload, userId);
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
});

const finalizeSchema = z.object({
  checksum: z.string().optional(),
  metadata: z.record(z.any()).optional()
});

router.post('/attachments/:id/finalize', async (req, res, next) => {
  try {
    const payload = finalizeSchema.parse(req.body ?? {});
    const { userId } = req as RequestWithUser;
    const attachment = await attachmentService.finalizeUpload(req.params.id, userId, payload);
    res.status(200).json(attachment);
  } catch (error) {
    next(error);
  }
});

router.get('/attachments', async (req, res, next) => {
  try {
    const { userId } = req as RequestWithUser;
    const attachments = await attachmentService.list(userId);
    res.json(attachments);
  } catch (error) {
    next(error);
  }
});

router.patch('/attachments/:id', async (req, res, next) => {
  try {
    const metadataSchema = z.record(z.any());
    const metadata = metadataSchema.parse(req.body ?? {});
    const { userId } = req as RequestWithUser;
    const attachment = await attachmentService.updateMetadata(req.params.id, userId, metadata);
    res.json(attachment);
  } catch (error) {
    next(error);
  }
});

router.delete('/attachments/:id', async (req, res, next) => {
  try {
    const { userId } = req as RequestWithUser;
    await attachmentService.delete(req.params.id, userId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.get('/attachments/:id/download', async (req, res, next) => {
  try {
    const { userId } = req as RequestWithUser;
    const download = await attachmentService.getDownloadUrl(req.params.id, userId);
    res.json(download);
  } catch (error) {
    next(error);
  }
});

router.get('/attachments/:id/ics', async (req, res, next) => {
  try {
    const { userId } = req as RequestWithUser;
    const ics = await attachmentService.generateIcs(req.params.id, userId);
    res.header('Content-Type', 'text/calendar');
    res.send(ics);
  } catch (error) {
    next(error);
  }
});

export default router;
