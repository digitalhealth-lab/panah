/**
 * Phase 2.5 Security Hardening, IDOR & Data Integrity Test Suite
 * Validates cryptographic authentication, token tampering resistance,
 * appointment ownership boundaries (IDOR prevention), and patient privacy.
 *
 * Uses an isolated temporary SQLite database in accordance with Rule 8.
 */

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { EventEmitter } from "node:events";
import { createAuthToken, verifyAuthToken } from "../server/api/auth.ts";
import { closeDatabase, getDatabase } from "../server/db/database.ts";
import { createApiMiddleware } from "../server/api/middleware.ts";
import { toISODateString, addDays } from "../src/utils/jalaliDate.ts";

console.log("================================================================");
console.log(
  "   PANAH PLATFORM — PHASE 2.5 SECURITY & IDOR AUDIT TEST SUITE   ",
);
console.log(
  "================================================================\n",
);

// 1. Setup Isolated Temporary Database (Rule 8)
const LIVE_DB_PATH = path.resolve("server/data/panah.db");
const ISOLATED_DB_PATH = path.resolve("server/data/test_phase25_isolated.db");

// Checkpoint and close any open instance on default path
const prepDb = getDatabase();
try {
  prepDb.exec("PRAGMA wal_checkpoint(TRUNCATE);");
} catch {}
closeDatabase();

// Copy live database to temporary isolated database
fs.copyFileSync(LIVE_DB_PATH, ISOLATED_DB_PATH);
process.env.panah_DB_PATH = ISOLATED_DB_PATH;

const isolatedDb = getDatabase();

// Setup Express middleware
const app = createApiMiddleware();

// Generate Verified Test Tokens for Distinct Personas
const adminToken = createAuthToken({
  phone: "09123333333",
  role: "admin",
  name: "مهندس علیرضا رضایی",
});

const doctorAToken = createAuthToken({
  phone: "09122222222",
  role: "doctor",
  name: "دکتر مریم رضایی (پزشک A)",
  doctorId: "doc-001",
});

const doctorBToken = createAuthToken({
  phone: "09124444444",
  role: "doctor",
  name: "دکتر علیرضا صادقی (پزشک B)",
  doctorId: "doc-2",
});

const patientAToken = createAuthToken({
  phone: "09121111111",
  role: "patient",
  name: "حاج رضا حسینی (بیمار A)",
  patientId: "pt-reza-01",
});

const patientBToken = createAuthToken({
  phone: "09123456789",
  role: "patient",
  name: "حاج احمد رضایی (بیمار B)",
  patientId: "pt-001",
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
      cookie() {
        return res;
      },
      setHeader() {
        return res;
      },
      end() {
        resolve({ status: statusCode, body: resBody });
      },
    };

    try {
      (app as any).handle(req, res, (err: any) => {
        if (err) reject(err);
        else resolve({ status: 404, body: { error: "Route not found" } });
      });
    } catch (e) {
      reject(e);
    }
  });
}

async function runSecurityTests() {
  try {
    // =================================================================
    // SECTION 1: AUTHENTICATION & HEADER SPOOFING AUDIT (TASK 1)
    // =================================================================
    console.log("--- SECTION 1: Authentication & Header Spoofing Audit ---");

    // 1.1 Unauthenticated request without headers
    console.log("1.1 Unauthenticated request to /api/admin/doctors");
    const r1 = await testRequest({ method: "GET", url: "/api/admin/doctors" });
    assert.strictEqual(
      r1.status,
      401,
      "Unauthenticated request to admin must be 401",
    );
    console.log("✓ Rejected unauthenticated request with 401 Unauthorized");

    // 1.2 Spoofed role header (x-user-role: admin) WITHOUT valid token
    console.log('1.2 Spoofed header "x-user-role: admin" without token');
    const r2 = await testRequest({
      method: "GET",
      url: "/api/admin/doctors",
      headers: { "x-user-role": "admin" },
    });
    assert.strictEqual(
      r2.status,
      401,
      "Spoofed x-user-role header must be rejected with 401",
    );
    console.log(
      "✓ Client-provided x-user-role header ignored; rejected with 401 Unauthorized",
    );

    // 1.3 Tampered token with invalid cryptographic signature
    console.log("1.3 Tampered token with forged signature");
    const forgedToken = adminToken.slice(0, -6) + "abc123";
    const r3 = await testRequest({
      method: "GET",
      url: "/api/admin/doctors",
      headers: { authorization: `Bearer ${forgedToken}` },
    });
    assert.strictEqual(
      r3.status,
      401,
      "Forged signature token must be rejected with 401",
    );
    console.log(
      "✓ Cryptographic tamper verification passed; forged token rejected with 401",
    );

    // 1.4 Expired token verification
    console.log("1.4 Expired token verification");
    const expiredToken = createAuthToken(
      { phone: "09123333333", role: "admin", name: "Admin" },
      -1000, // Expired in the past
    );
    const r4 = await testRequest({
      method: "GET",
      url: "/api/admin/doctors",
      headers: { authorization: `Bearer ${expiredToken}` },
    });
    assert.strictEqual(
      r4.status,
      401,
      "Expired token must be rejected with 401",
    );
    console.log("✓ Expired token rejected with 401");

    // 1.5 Legitimate admin token accessing admin endpoint
    console.log("1.5 Legitimate admin token accessing /api/admin/doctors");
    const r5 = await testRequest({
      method: "GET",
      url: "/api/admin/doctors",
      headers: { authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(r5.status, 200);
    assert.strictEqual(r5.body.success, true);
    console.log("✓ Authenticated admin permitted with 200 OK\n");

    // =================================================================
    // SECTION 2: APPOINTMENT OWNERSHIP & IDOR TESTING (TASK 2)
    // =================================================================
    console.log("--- SECTION 2: Appointment Ownership & IDOR Testing ---");

    // Setup two distinct appointments:
    // Apt 1: Belongs to Doctor A (doc-001) and Patient A (pt-reza-01)
    // Apt 2: Belongs to Doctor B (doc-002) and Patient B (pt-001)
    const testDate = toISODateString(addDays(new Date(), 5));

    const aptAId = "apt-sec-doctor-a";
    const aptBId = "apt-sec-doctor-b";

    isolatedDb
      .prepare(
        `
      INSERT OR REPLACE INTO appointments (
        id, doctorId, patientId, patientName, patientPhone, appointmentDate,
        startTime, endTime, visitType, status, price, reason
      ) VALUES 
        (?, 'doc-001', 'pt-reza-01', 'حاج رضا حسینی', '09121111111', ?, '09:00', '09:30', 'video', 'confirmed', 350000, 'علت A'),
        (?, 'doc-2', 'pt-001', 'حاج احمد رضایی', '09123456789', ?, '10:00', '10:30', 'video', 'confirmed', 350000, 'علت B')
    `,
      )
      .run(aptAId, testDate, aptBId, testDate);

    // 2.1 Doctor A attempts to read Doctor B's appointment
    console.log(
      "2.1 Doctor A attempts to read Doctor B's appointment (IDOR Read)",
    );
    const idor1 = await testRequest({
      method: "GET",
      url: `/api/appointments/${aptBId}`,
      headers: { authorization: `Bearer ${doctorAToken}` },
    });
    assert.strictEqual(
      idor1.status,
      403,
      "Doctor A reading Doctor B's appointment must return 403",
    );
    assert.ok(
      idor1.body.error.includes("پزشک دیگری"),
      "Safe Persian error message returned",
    );
    console.log(
      "✓ Blocked Doctor A reading Doctor B appointment with 403 Forbidden",
    );

    // 2.2 Doctor A attempts to reschedule Doctor B's appointment
    console.log(
      "2.2 Doctor A attempts to reschedule Doctor B's appointment (IDOR Modify)",
    );
    const idor2 = await testRequest({
      method: "PATCH",
      url: `/api/appointments/${aptBId}`,
      headers: { authorization: `Bearer ${doctorAToken}` },
      body: {
        action: "reschedule",
        date: testDate,
        startTime: "11:00",
        endTime: "11:30",
      },
    });
    assert.strictEqual(
      idor2.status,
      403,
      "Doctor A modifying Doctor B's appointment must return 403",
    );
    console.log(
      "✓ Blocked Doctor A rescheduling Doctor B appointment with 403 Forbidden",
    );

    // 2.3 Doctor A attempts to cancel Doctor B's appointment
    console.log(
      "2.3 Doctor A attempts to cancel Doctor B's appointment (IDOR Cancel)",
    );
    const idor3 = await testRequest({
      method: "DELETE",
      url: `/api/appointments/${aptBId}`,
      headers: { authorization: `Bearer ${doctorAToken}` },
    });
    assert.strictEqual(
      idor3.status,
      403,
      "Doctor A cancelling Doctor B's appointment must return 403",
    );
    console.log(
      "✓ Blocked Doctor A cancelling Doctor B appointment with 403 Forbidden",
    );

    // 2.4 Patient A attempts to read Patient B's appointment
    console.log(
      "2.4 Patient A attempts to read Patient B's appointment (IDOR Read)",
    );
    const idor4 = await testRequest({
      method: "GET",
      url: `/api/appointments/${aptBId}`,
      headers: { authorization: `Bearer ${patientAToken}` },
    });
    assert.strictEqual(
      idor4.status,
      403,
      "Patient A reading Patient B's appointment must return 403",
    );
    assert.ok(idor4.body.error.includes("بیمار دیگری"));
    console.log(
      "✓ Blocked Patient A reading Patient B appointment with 403 Forbidden",
    );

    // 2.5 Patient A attempts to modify Patient B's appointment
    console.log(
      "2.5 Patient A attempts to modify Patient B's appointment (IDOR Modify)",
    );
    const idor5 = await testRequest({
      method: "PATCH",
      url: `/api/appointments/${aptBId}`,
      headers: { authorization: `Bearer ${patientAToken}` },
      body: {
        action: "reschedule",
        date: testDate,
        startTime: "11:00",
        endTime: "11:30",
      },
    });
    assert.strictEqual(
      idor5.status,
      403,
      "Patient A modifying Patient B's appointment must return 403",
    );
    console.log(
      "✓ Blocked Patient A modifying Patient B appointment with 403 Forbidden",
    );

    // 2.6 Unauthenticated user attempts to access appointment details
    console.log(
      "2.6 Unauthenticated user attempts to access appointment details",
    );
    const idor6 = await testRequest({
      method: "GET",
      url: `/api/appointments/${aptAId}`,
    });
    assert.strictEqual(
      idor6.status,
      401,
      "Unauthenticated appointment detail access must return 401",
    );
    console.log(
      "✓ Blocked unauthenticated appointment access with 401 Unauthorized",
    );

    // 2.7 Non-admin attempts to access admin endpoints
    console.log(
      "2.7 Non-admin (doctor/patient) attempts to access /api/admin/appointments",
    );
    const idor7Doc = await testRequest({
      method: "GET",
      url: "/api/admin/appointments",
      headers: { authorization: `Bearer ${doctorAToken}` },
    });
    assert.strictEqual(
      idor7Doc.status,
      403,
      "Doctor accessing admin endpoint must return 403",
    );

    const idor7Pt = await testRequest({
      method: "GET",
      url: "/api/admin/appointments",
      headers: { authorization: `Bearer ${patientAToken}` },
    });
    assert.strictEqual(
      idor7Pt.status,
      403,
      "Patient accessing admin endpoint must return 403",
    );
    console.log(
      "✓ Non-admin access to admin endpoints strictly rejected with 403 Forbidden",
    );

    // 2.8 Positive Case: Doctor A reading Doctor A's OWN appointment
    console.log("2.8 Doctor A reading Doctor A's OWN appointment");
    const okDoc = await testRequest({
      method: "GET",
      url: `/api/appointments/${aptAId}`,
      headers: { authorization: `Bearer ${doctorAToken}` },
    });
    assert.strictEqual(okDoc.status, 200);
    assert.strictEqual(okDoc.body.appointment.id, aptAId);
    console.log("✓ Doctor authorized to access own appointment");

    // 2.9 Positive Case: Patient A reading Patient A's OWN appointment
    console.log("2.9 Patient A reading Patient A's OWN appointment");
    const okPt = await testRequest({
      method: "GET",
      url: `/api/appointments/${aptAId}`,
      headers: { authorization: `Bearer ${patientAToken}` },
    });
    assert.strictEqual(okPt.status, 200);
    assert.strictEqual(okPt.body.appointment.id, aptAId);
    console.log("✓ Patient authorized to access own appointment");

    // 2.10 Positive Case: Admin reading appointment
    console.log("2.10 Admin reading appointment for clinical oversight");
    const okAdmin = await testRequest({
      method: "GET",
      url: `/api/appointments/${aptBId}`,
      headers: { authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(okAdmin.status, 200);
    console.log("✓ Admin authorized for clinic-wide appointment access\n");

    // =================================================================
    // SECTION 3: PATIENT DATA PRIVACY AUDIT (TASK 3)
    // =================================================================
    console.log("--- SECTION 3: Patient Data Privacy Audit ---");

    // 3.1 Public Available Slots sanitize internal appointmentId
    console.log(
      "3.1 Public /api/doctors/:id/available-slots sanitizes appointmentId",
    );
    const pubSlots = await testRequest({
      method: "GET",
      url: "/api/doctors/doc-001/available-slots",
    });
    assert.strictEqual(pubSlots.status, 200);
    for (const slot of pubSlots.body.slots) {
      assert.strictEqual(
        slot.appointmentId,
        undefined,
        "appointmentId must not leak in public slot queries",
      );
    }
    console.log(
      "✓ Verified 0 appointmentId leaks in public available-slots query",
    );

    // 3.2 Admin Patients list sanitizes raw private profileJson
    console.log(
      "3.2 Admin /api/admin/patients sanitizes raw profileJson notes",
    );
    const adminPts = await testRequest({
      method: "GET",
      url: "/api/admin/patients",
      headers: { authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(adminPts.status, 200);
    for (const pt of adminPts.body.patients) {
      assert.strictEqual(
        pt.profileJson,
        undefined,
        "profileJson must not be exposed in general patient list",
      );
    }
    console.log(
      "✓ Verified raw profileJson is omitted from admin patient list",
    );

    // 3.3 Listing appointments auto-scopes to caller
    console.log(
      "3.3 GET /api/appointments auto-scopes to authenticated doctor",
    );
    const docList = await testRequest({
      method: "GET",
      url: "/api/appointments",
      headers: { authorization: `Bearer ${doctorAToken}` },
    });
    assert.strictEqual(docList.status, 200);
    for (const apt of docList.body.appointments) {
      assert.ok(
        apt.doctorId === "doc-001" || apt.doctorId === "doc-1",
        `Doctor A must not receive Doctor B appointments (received ${apt.doctorId})`,
      );
    }
    console.log(
      "✓ Verified server enforces strict doctorId scoping on appointment lists\n",
    );

    console.log(
      "================================================================",
    );
    console.log(
      "   ALL 18 SECURITY, IDOR & PRIVACY AUDIT TESTS PASSED!          ",
    );
    console.log(
      "================================================================",
    );
  } finally {
    // Clean up isolated temporary database
    closeDatabase();
    delete process.env.panah_DB_PATH;
    try {
      if (fs.existsSync(ISOLATED_DB_PATH)) fs.unlinkSync(ISOLATED_DB_PATH);
      const shm = `${ISOLATED_DB_PATH}-shm`;
      const wal = `${ISOLATED_DB_PATH}-wal`;
      if (fs.existsSync(shm)) fs.unlinkSync(shm);
      if (fs.existsSync(wal)) fs.unlinkSync(wal);
    } catch {}
  }
}

runSecurityTests();
