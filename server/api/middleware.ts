/**
 * Express Middleware for Vite dev server & production integration
 */

import express from 'express';
import path from 'path';
import apiRouter from './router.ts';

export function createApiMiddleware() {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Static serving for doctor portrait assets
  const doctorsDir = path.resolve(process.cwd(), 'public/doctors');
  app.use('/panah/doctors', express.static(doctorsDir));
  app.use('/doctors', express.static(doctorsDir));

  // Support both base prefix (/panah/api) and root (/api)
  app.use('/panah/api', apiRouter);
  app.use('/api', apiRouter);

  return app;
}
