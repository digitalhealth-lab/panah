/**
 * Patient Panel & Medications Integration Test Suite
 *
 * Verifies:
 * 1. Retrieval of doctor prescriptions from patient endpoint (/api/patient/prescriptions)
 * 2. Proper SQL JOIN with doctor table (returns doctorName, doctorSpecialty, doctorAvatar)
 * 3. Querying by doctorId and/or appointmentId
 * 4. Graceful handling of empty states when no prescription exists
 * 5. Prescription tracking code and parsed items validation
 *
 * Uses an isolated temporary SQLite database in accordance with Rule 8.
 */

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { EventEmitter } from "node:events";
import { createAuthToken } from "../server/api/auth.ts";
import { closeDatabase, getDatabase } from "../server/db/database.ts";
import { createApiMiddleware } from "../server/api/middleware.ts";
import { initializeDatabase } from "../server/db/schema.ts";

console.log("================================================================");
console.log("  PANAH — PATIENT PANEL & MEDICATIONS INTEGRATION TEST SUITE    ");
console.log(
  "================================================================\n",
);

// Setup Isolated Temporary Database (Rule 8)
const LIVE_DB_PATH = path.resolve("server/data/panah.db");
const ISOLATED_DB_PATH = path.resolve(
  "server/data/test_patient_medications_isolated.db",
);

closeDatabase();
fs.copyFileSync(LIVE_DB_PATH, ISOLATED_DB_PATH);
if (fs.existsSync(LIVE_DB_PATH + "-wal")) {
  try {
    fs.copyFileSync(LIVE_DB_PATH + "-wal", ISOLATED_DB_PATH + "-wal");
  } catch {}
}
process.env.panah_DB_PATH = ISOLATED_DB_PATH;

const isolatedDb = getDatabase();
initializeDatabase(isolatedDb);

// Ensure test prescription exists in isolated db
isolatedDb.exec(`
  INSERT OR REPLACE INTO prescriptions (
    id, trackingCode, doctorId, patientId, appointmentId, patientName, patientNationalId, diagnosis, itemsJson, status
  ) VALUES (
    'rx-test-001',
    'EP-810536',
    'doc-001',
    'pt-001',
    'apt-001',
    'حاج احمد رضایی',
    '۰۰۴-۵۶۷۸۹۱-۲',
    'مشاوره تخصصی و پایش دارویی سالمند',
    '[{"id":"item-1","drugId":"drug-06","nameFa":"آملودیپین","nameEn":"Amlodipine","dosage":"۵ میلی‌گرم","form":"قرص","frequency":"یک روز در میان","timing":"موقع خواب","quantity":30,"note":"عصرها در ساعت مشخص جهت پایش فشار خون."}]',
    'submitted'
  );
`);

const app = createApiMiddleware();

// Patient Token for Authentication
const patientToken = createAuthToken({
  phone: "09121111111",
  role: "patient",
  name: "حاج احمد رضایی",
  patientId: "pt-001",
});

// Helper for Mock HTTP Request into Express Middleware
async function testRequest(options: {
  method: string;
  url: string;
  body?: any;
  headers?: Record<string, string>;
}): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const [pathPart, queryPart] = options.url.split("?");
    const query: Record<string, string> = {};
    if (queryPart) {
      for (const pair of queryPart.split("&")) {
        const [k, v] = pair.split("=");
        query[decodeURIComponent(k)] = decodeURIComponent(v || "");
      }
    }

    const req: any = new EventEmitter();
    req.method = options.method.toUpperCase();
    req.url = options.url;
    req.originalUrl = options.url;
    req.query = query;
    req.body = options.body || {};
    req.headers = {
      "content-type": "application/json",
      host: "localhost",
      ...(options.headers || {}),
    };

    let statusCode = 200;
    let resBody: any = "";

    const res: any = {
      status(code: number) {
        statusCode = code;
        return res;
      },
      json(data: any) {
        resBody = data;
        resolve({ status: statusCode, body: resBody });
        return res;
      },
      send(data: any) {
        try {
          resBody = JSON.parse(data);
        } catch {
          resBody = data;
        }
        resolve({ status: statusCode, body: resBody });
        return res;
      },
      setHeader() {
        return res;
      },
      getHeader() {
        return undefined;
      },
    };

    try {
      app(req, res, (err: any) => {
        if (err) reject(err);
        else resolve({ status: statusCode, body: resBody });
      });
    } catch (e) {
      reject(e);
    }
  });
}

async function runTest(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`• ${name} ... ✅ PASSED`);
  } catch (err: any) {
    console.error(`✗ ${name}`);
    console.error(`  Error: ${err.message}`);
    process.exit(1);
  }
}

async function main() {
  console.log("--- 1. PATIENT PRESCRIPTION RETRIEVAL BY DOCTOR ID ---");

  await runTest(
    "1.1 GET /api/patient/prescriptions?doctorId=doc-001 returns prescription with doctor details",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/patient/prescriptions?doctorId=doc-001",
        headers: { authorization: `Bearer ${patientToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.prescriptions));
      assert.ok(
        res.body.prescriptions.length >= 1,
        "Should return at least one prescription",
      );

      const rx = res.body.prescriptions[0];
      assert.strictEqual(rx.doctorId, "doc-001");
      assert.strictEqual(rx.patientId, "pt-001");
      assert.ok(
        rx.trackingCode.startsWith("EP-"),
        "Should contain tracking code",
      );
      assert.strictEqual(
        rx.doctorName,
        "دکتر مریم رضایی",
        "Should JOIN and return doctorName",
      );
      assert.ok(rx.doctorSpecialty, "Should JOIN and return doctorSpecialty");
      assert.ok(Array.isArray(rx.items), "Items should be parsed JSON array");
      assert.ok(rx.items.length >= 1, "Should contain prescribed medications");
      assert.strictEqual(rx.items[0].nameFa, "آملودیپین");
    },
  );

  console.log("\n--- 2. PATIENT PRESCRIPTION RETRIEVAL BY APPOINTMENT ID ---");

  await runTest(
    "2.1 GET /api/patient/prescriptions?doctorId=doc-001&appointmentId=apt-001 returns visit prescription",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/patient/prescriptions?doctorId=doc-001&appointmentId=apt-001",
        headers: { authorization: `Bearer ${patientToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.prescriptions.length >= 1);
      const rx = res.body.prescriptions[0];
      assert.ok(rx.items.length > 0);
      assert.ok(rx.diagnosis, "Should include doctor clinical diagnosis");
    },
  );

  console.log("\n--- 3. EMPTY STATE VERIFICATION ---");

  await runTest(
    "3.1 GET /api/patient/prescriptions for doctor with no prescriptions returns empty array gracefully",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/patient/prescriptions?doctorId=doc-999",
        headers: { authorization: `Bearer ${patientToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.count, 0);
      assert.deepStrictEqual(res.body.prescriptions, []);
    },
  );

  console.log("\n--- 4. GENERAL PRESCRIPTIONS ENDPOINT ---");

  await runTest(
    "4.1 GET /api/prescriptions returns all prescriptions with doctor metadata",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/prescriptions",
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.prescriptions));
      assert.ok(res.body.prescriptions.length >= 1);
      assert.ok(res.body.prescriptions[0].doctorName);
    },
  );

  // Cleanup isolated test database
  closeDatabase();
  try {
    fs.unlinkSync(ISOLATED_DB_PATH);
    if (fs.existsSync(ISOLATED_DB_PATH + "-wal"))
      fs.unlinkSync(ISOLATED_DB_PATH + "-wal");
    if (fs.existsSync(ISOLATED_DB_PATH + "-shm"))
      fs.unlinkSync(ISOLATED_DB_PATH + "-shm");
  } catch {}

  console.log(
    "\n================================================================",
  );
  console.log(
    "  ALL PATIENT PRESCRIPTION & MEDICATION TESTS PASSED! ✓         ",
  );
  console.log(
    "================================================================",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
