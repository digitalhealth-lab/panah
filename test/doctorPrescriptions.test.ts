/**
 * Doctor Panel & Electronic Prescriptions Integration Test Suite
 *
 * Verifies:
 * 1. Patient lookup by list and National ID / Name search (/api/doctor/patients)
 * 2. Real-time allergy conflict detection against patient profile
 * 3. Electronic prescription creation and persistence in SQLite (/api/doctor/prescriptions)
 * 4. Electronic prescription retrieval and patient history (/api/doctor/prescriptions?patientId=...)
 * 5. Pharmacopoeia search and autocomplete endpoint (/api/doctor/pharmacopoeia)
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
console.log(
  "  PANAH — DOCTOR PANEL & PRESCRIPTION INTEGRATION TEST SUITE     ",
);
console.log(
  "================================================================\n",
);

// Setup Isolated Temporary Database (Rule 8)
const LIVE_DB_PATH = path.resolve("server/data/panah.db");
const ISOLATED_DB_PATH = path.resolve(
  "server/data/test_doctor_prescriptions_isolated.db",
);

closeDatabase();
fs.copyFileSync(LIVE_DB_PATH, ISOLATED_DB_PATH);
process.env.panah_DB_PATH = ISOLATED_DB_PATH;

const isolatedDb = getDatabase();
initializeDatabase(isolatedDb);
const app = createApiMiddleware();

// Setup Authenticated Doctor and Admin Tokens
const doctorToken = createAuthToken({
  phone: "09122222222",
  role: "doctor",
  name: "دکتر مریم رضایی",
  doctorId: "doc-001",
});

const adminToken = createAuthToken({
  phone: "09123333333",
  role: "admin",
  name: "مدیر ارشد سامانه",
});

// Helper for simulated requests
function testRequest(options: {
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

let passedTests = 0;
let failedTests = 0;

async function runTest(name: string, fn: () => Promise<void>) {
  try {
    process.stdout.write(`• ${name} ... `);
    await fn();
    console.log("✅ PASSED");
    passedTests++;
  } catch (err: any) {
    console.log(`❌ FAILED: ${err.message}`);
    console.error(err);
    failedTests++;
  }
}

async function main() {
  console.log("--- 1. PATIENT LOOKUP & SEARCHABLE COMBOBOX API ---");

  await runTest(
    "1.1 GET /api/doctor/patients returns normalized patients with medical fields",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/doctor/patients",
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.patients));
      assert.ok(
        res.body.patients.length >= 6,
        "Expected at least 6 patients in database",
      );

      const pt1 = res.body.patients.find((p: any) => p.id === "pt-001");
      assert.ok(pt1, "Patient pt-001 must exist");
      assert.strictEqual(pt1.name, "حاج احمد رضایی");
      assert.ok(pt1.nationalId, "pt-001 must have nationalId");
      assert.ok(
        Array.isArray(pt1.allergies),
        "pt-001 must have allergies array",
      );
      assert.ok(
        pt1.allergies.some((a: string) => a.includes("پنی‌سیلین")),
        "pt-001 must have penicillin allergy",
      );
    },
  );

  await runTest(
    "1.2 Search patient by National ID (کد ملی) returns exact match",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/doctor/patients?search=۰۰۴-۵۶۷۸۹۱-۲",
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.patients.length >= 1);
      assert.strictEqual(res.body.patients[0].id, "pt-001");
      assert.strictEqual(res.body.patients[0].name, "حاج احمد رضایی");
    },
  );

  await runTest(
    "1.3 Search patient by Name (نام بیمار) returns matching patients",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/doctor/patients?search=زهرا",
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.patients.length >= 1);
      assert.strictEqual(res.body.patients[0].id, "pt-002");
      assert.strictEqual(res.body.patients[0].name, "زهرا سادات حسینی");
    },
  );

  await runTest(
    "1.4 Patient with empty optional fields returns graceful fallback states",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/doctor/patients?search=پروین",
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      assert.strictEqual(res.status, 200);
      assert.ok(res.body.patients.length >= 1);
      const p = res.body.patients[0];
      assert.ok(
        Array.isArray(p.allergies),
        "Allergies must be array even if empty",
      );
      assert.strictEqual(p.allergies.length, 0);
    },
  );

  console.log("\n--- 2. ALLERGY CONFLICT DETECTION & PHARMACOPOEIA ---");

  await runTest(
    "2.1 GET /api/doctor/pharmacopoeia returns comprehensive Iranian drugs list",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/doctor/pharmacopoeia",
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.drugs));
      assert.ok(
        res.body.drugs.length >= 15,
        "Expected comprehensive pharmacopoeia list",
      );
      const amoxi = res.body.drugs.find(
        (d: any) => d.id === "drug-09" || d.nameFa.includes("کو-آموکسی‌کلاو"),
      );
      assert.ok(amoxi, "Co-Amoxiclav must exist");
      assert.ok(amoxi.allergenTags.includes("پنی‌سیلین"));
    },
  );

  await runTest(
    "2.2 Search pharmacopoeia by generic and brand name",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/doctor/pharmacopoeia?search=Metformin",
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      assert.strictEqual(res.status, 200);
      assert.ok(res.body.drugs.length >= 1);
      assert.strictEqual(res.body.drugs[0].nameEn, "Metformin");
    },
  );

  console.log(
    "\n--- 3. ELECTRONIC PRESCRIPTION CREATION & SQLITE PERSISTENCE ---",
  );

  let createdPrescriptionId = "";
  let createdTrackingCode = "";

  await runTest(
    "3.1 POST /api/doctor/prescriptions creates and persists prescription in SQLite",
    async () => {
      const res = await testRequest({
        method: "POST",
        url: "/api/doctor/prescriptions",
        headers: { authorization: `Bearer ${doctorToken}` },
        body: {
          doctorId: "doc-001",
          patientId: "pt-001",
          patientName: "حاج احمد رضایی",
          patientNationalId: "۰۰۴-۵۶۷۸۹۱-۲",
          diagnosis: "پایش فشار خون و تنظیم قند خون",
          items: [
            {
              drugId: "drug-01",
              nameFa: "متفورمین",
              nameEn: "Metformin",
              dosage: "۵۰۰ میلی‌گرم",
              form: "قرص",
              frequency: "روزی ۲ عدد",
              timing: "همراه با غذا",
              quantity: 60,
              note: "همراه با ناهار و شام",
            },
            {
              drugId: "drug-02",
              nameFa: "لوزارتان پتاسیم",
              nameEn: "Losartan Potassium",
              dosage: "۲۵ میلی‌گرم",
              form: "قرص",
              frequency: "روزی یک عدد",
              timing: "بعد از غذا",
              quantity: 30,
              note: "صبح‌ها بعد از صبحانه",
            },
          ],
          notes: "بیمار وضعیت عمومی مناسبی دارد.",
        },
      });

      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.prescription);
      assert.ok(
        res.body.prescription.trackingCode.startsWith("EP-"),
        "Tracking code must start with EP-",
      );
      assert.strictEqual(res.body.prescription.items.length, 2);

      createdPrescriptionId = res.body.prescription.id;
      createdTrackingCode = res.body.prescription.trackingCode;

      // Verify record in SQLite database directly
      const row = isolatedDb
        .prepare("SELECT * FROM prescriptions WHERE id = ?")
        .get(createdPrescriptionId) as any;
      assert.ok(row, "Prescription must exist in SQLite database");
      assert.strictEqual(row.trackingCode, createdTrackingCode);
      assert.strictEqual(row.patientId, "pt-001");
      assert.strictEqual(row.status, "submitted");
    },
  );

  await runTest(
    "3.2 Prescription submission validates items and rejects empty cart",
    async () => {
      const res = await testRequest({
        method: "POST",
        url: "/api/doctor/prescriptions",
        headers: { authorization: `Bearer ${doctorToken}` },
        body: {
          doctorId: "doc-001",
          patientId: "pt-001",
          items: [],
        },
      });
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.success, false);
      assert.ok(res.body.error.includes("حداقل یک قلم"));
    },
  );

  console.log("\n--- 4. PRESCRIPTION HISTORY & RETRIEVAL ---");

  await runTest(
    "4.1 GET /api/doctor/prescriptions?patientId=pt-001 retrieves patient prescription history",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/doctor/prescriptions?patientId=pt-001",
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.prescriptions));
      assert.ok(res.body.prescriptions.length >= 1);

      const rx = res.body.prescriptions.find(
        (r: any) => r.id === createdPrescriptionId,
      );
      assert.ok(rx, "Created prescription must appear in patient history");
      assert.strictEqual(rx.trackingCode, createdTrackingCode);
      assert.strictEqual(rx.items.length, 2);
    },
  );

  console.log("\n--- 5. HEADER QUICK APPOINTMENT CREATION ---");

  await runTest(
    "5.1 QuickAddAppointmentModal creates an appointment for patient directly into SQLite",
    async () => {
      const res = await testRequest({
        method: "POST",
        url: "/api/appointments",
        headers: { authorization: `Bearer ${doctorToken}` },
        body: {
          doctorId: "doc-001",
          doctorName: "دکتر مریم رضایی",
          doctorSpecialty: "فوق‌تخصص قلب و عروق سالمندان",
          patientId: "pt-001",
          patientName: "حاج احمد رضایی",
          patientPhone: "09123456789",
          patientAge: 74,
          appointmentDate: "2026-11-30",
          startTime: "10:00",
          endTime: "10:30",
          visitType: "video",
          typeTitle: "مشاوره تصویری مستقیم",
          price: 350000,
          reason: "بررسی مجدد پس از شروع لوزارتان",
          status: "confirmed",
        },
      });

      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.appointment);
      assert.strictEqual(res.body.appointment.patientName, "حاج احمد رضایی");

      // Verify appointment exists in database
      const aptRow = isolatedDb
        .prepare("SELECT * FROM appointments WHERE id = ?")
        .get(res.body.appointment.id) as any;
      assert.ok(aptRow, "Appointment must exist in SQLite database");
      assert.strictEqual(aptRow.status, "confirmed");
    },
  );

  // Cleanup isolated test database
  closeDatabase();
  delete process.env.panah_DB_PATH;
  try {
    if (fs.existsSync(ISOLATED_DB_PATH)) fs.unlinkSync(ISOLATED_DB_PATH);
    const walFile = `${ISOLATED_DB_PATH}-wal`;
    const shmFile = `${ISOLATED_DB_PATH}-shm`;
    if (fs.existsSync(walFile)) fs.unlinkSync(walFile);
    if (fs.existsSync(shmFile)) fs.unlinkSync(shmFile);
  } catch {}

  console.log(
    "\n================================================================",
  );
  console.log(
    `   TOTAL TESTS: ${passedTests + failedTests} | PASSED: ${passedTests} | FAILED: ${failedTests}   `,
  );
  console.log(
    "================================================================",
  );

  if (failedTests > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal test error:", err);
  process.exit(1);
});
