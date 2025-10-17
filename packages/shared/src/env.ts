import type { DotenvConfigOptions } from 'dotenv';
import { config } from 'dotenv';
import { z } from 'zod';

const EnvironmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  VECTOR_STORE_URL: z.string().url().optional(),
  API_PORT: z.coerce.number().default(3000),
  WEB_PORT: z.coerce.number().default(3001),
  API_BASE_URL: z.string().url().optional()
});

type Environment = z.infer<typeof EnvironmentSchema>;

type DotenvConfigInput = DotenvConfigOptions | DotenvConfigOptions[] | undefined;

let cachedEnvironment: Environment | undefined;

const applyDotenvConfig = (options: DotenvConfigInput) => {
  const optionList = Array.isArray(options) ? options : options ? [options] : [];

  const results = [config()];

  for (const option of optionList) {
    results.push(
      config({
        override: true,
        ...option
      })
    );
  }

  for (const result of results) {
    const error = result?.error as NodeJS.ErrnoException | undefined;

    if (error && error.code !== 'ENOENT') {
      throw error;
    }
  }
};

export const loadEnvironment = (options?: DotenvConfigInput): Environment => {
  if (!cachedEnvironment) {
    applyDotenvConfig(options);

    const parsed = EnvironmentSchema.safeParse(process.env);

    if (!parsed.success) {
      const formatted = parsed.error.flatten().fieldErrors;
      const details = Object.entries(formatted)
        .map(([key, issues]) => `${key}: ${issues?.join(', ')}`)
        .join('; ');

      throw new Error(`Invalid environment configuration: ${details}`);
    }

    cachedEnvironment = parsed.data;
  }

  return cachedEnvironment;
};

export const resetEnvironmentCache = (): void => {
  cachedEnvironment = undefined;
};

export { EnvironmentSchema };
export type { Environment };
