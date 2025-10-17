import path from 'node:path';

import { loadEnvironment } from '@fullstack/shared/env';

export const bootstrap = (): void => {
  const env = loadEnvironment({ path: path.resolve(process.cwd(), 'apps/web/.env') });
  console.log(`[web] Ready on port ${env.WEB_PORT}`);
};

if (process.env.NODE_ENV !== 'test') {
  bootstrap();
}
