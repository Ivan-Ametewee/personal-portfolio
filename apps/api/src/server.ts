import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createDefaultServices } from './services.js';

const env = loadEnv();

createApp(env, createDefaultServices(env)).listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT} (${env.NODE_ENV})`);
});
