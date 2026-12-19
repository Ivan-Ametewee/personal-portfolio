import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createLogger } from './config/logger.js';
import { createDefaultServices } from './services.js';

const env = loadEnv();

createApp(env, createDefaultServices(env)).listen(env.PORT, () => {
  createLogger(env.NODE_ENV).info({ port: env.PORT, env: env.NODE_ENV }, 'API listening');
});
