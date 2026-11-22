/**
 * Standalone API Server for panah
 * Can run independently or via Vite development server
 */

import express from "express";
import { createApiMiddleware } from "./api/middleware";
import { seedDatabase } from "./db/seed";

const app = express();
const PORT = process.env.API_PORT || 3001;

seedDatabase();
app.use(createApiMiddleware());

app.listen(PORT, () => {
  console.log(
    `panah SQLite REST API Server running on http://localhost:${PORT}/api`,
  );
});
