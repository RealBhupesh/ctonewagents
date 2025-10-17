import { Router } from 'express';
import { z } from 'zod';
import { WebhookService } from '../integrations/WebhookService';

const router = Router();
const webhookService = new WebhookService();

router.get('/integrations/webhooks', async (_req, res, next) => {
  try {
    const subscriptions = await webhookService.list();
    res.json(subscriptions);
  } catch (error) {
    next(error);
  }
});

const webhookSchema = z.object({
  url: z.string().url(),
  eventTypes: z.array(z.enum(['attachment.created', 'attachment.available', 'attachment.deleted'])).nonempty(),
  secret: z.string().optional()
});

router.post('/integrations/webhooks', async (req, res, next) => {
  try {
    const payload = webhookSchema.parse(req.body);
    const subscription = await webhookService.register(payload.url, payload.eventTypes, payload.secret);
    res.status(201).json(subscription);
  } catch (error) {
    next(error);
  }
});

router.delete('/integrations/webhooks/:id', async (req, res, next) => {
  try {
    const deleted = await webhookService.delete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Subscription not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
