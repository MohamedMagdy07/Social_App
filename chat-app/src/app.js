import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { moduleRoutes } from './modules/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  moduleRoutes.forEach(([prefix, router]) => app.use(prefix, router));

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  });

  return app;
}
