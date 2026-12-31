import type { INestApplication } from '@nestjs/common';

export const API_PREFIX = 'api';

/** Shared app configuration: used by main.ts and the e2e tests. */
export function configureApp(app: INestApplication): INestApplication {
  app.setGlobalPrefix(API_PREFIX);
  return app;
}
