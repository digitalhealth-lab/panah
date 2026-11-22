/**
 * Centralized SQLite Database Client for panah
 * Uses Node.js native DatabaseSync (node:sqlite)
 * Stored securely in server/data/panah.db
 */

import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

// Resolve database storage directory outside public/
const DB_DIR = path.resolve(process.cwd(), "server/data");
const DB_PATH = fs.existsSync(path.join(DB_DIR, "sympad.db"))
  ? path.join(DB_DIR, "sympad.db")
  : path.join(DB_DIR, "panah.db");

let dbInstance: DatabaseSync | null = null;

export function getDatabase(): DatabaseSync {
  const currentDbPath = process.env.panah_DB_PATH || process.env.SYMPAD_DB_PATH || DB_PATH;
  if (!dbInstance) {
    const targetDir = path.dirname(currentDbPath);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    dbInstance = new DatabaseSync(currentDbPath);

    // Enable WAL mode for high concurrency and performance
    dbInstance.exec("PRAGMA journal_mode = WAL;");
    dbInstance.exec("PRAGMA foreign_keys = ON;");
    dbInstance.exec("PRAGMA busy_timeout = 5000;");
  }

  return dbInstance;
}

export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export { DB_PATH, DB_DIR };
