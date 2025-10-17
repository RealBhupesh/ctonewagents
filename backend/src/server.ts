import express from 'express';
import cors from 'cors';
import attachmentRoutes from './routes/attachmentRoutes';
import integrationRoutes from './routes/integrationRoutes';
import { withUserContext } from './middleware/userContext';
import { errorHandler } from './middleware/errorHandler';
import { config } from './config';
import { CleanupJob } from './jobs/CleanupJob';

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(withUserContext);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', attachmentRoutes);
app.use('/api', integrationRoutes);

app.use(errorHandler);

const port = config.port;

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Attachments API listening on port ${port}`);
  });

  new CleanupJob().start();
}

export default app;
