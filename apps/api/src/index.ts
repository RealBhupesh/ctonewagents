import path from 'node:path';

import { loadEnvironment } from '@fullstack/shared/env';

export const bootstrap = (): void => {
  const env = loadEnvironment({ path: path.resolve(process.cwd(), 'apps/api/.env') });
  console.log(`[api] Ready on port ${env.API_PORT}`);
};

if (process.env.NODE_ENV !== 'test') {
  bootstrap();
}
