/**
 * Phase 3 Comprehensive End-to-End User Journeys & Cross-Panel Consistency Test Suite
 *
 * Tests:
 * 1. Journey A: Public Website & Guest Booking
 * 2. Journey B: Patient Panel (Login, appointments list, detail, cancellation, slot freeing)
 * 3. Journey C: Doctor Panel (Appointments management, status update, rescheduling, schedule)
 * 4. Journey D: Admin Panel (Statistics, doctor/patient directories, monitoring, admin cancellation)
 * 5. Cross-Panel Consistency: Real-time SQLite single-source-of-truth across Patient, Doctor, and Admin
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
import { toISODateString, addDays } from "../src/utils/jalaliDate.ts";

console.log("================================================================");
console.log("  PANAH PLATFORM — PHASE 3 END-TO-END JOURNEYS TEST SUITE       ");
console.log(
  "================================================================\n",
);

// 1. Setup Isolated Temporary Database (Rule 8)
const LIVE_DB_PATH = path.resolve("server/data/panah.db");
const ISOLATED_DB_PATH = path.resolve("server/data/test_phase3_isolated.db");

// Close any open default instance
closeDatabase();

// Copy live database to isolated temporary location
fs.copyFileSync(LIVE_DB_PATH, ISOLATED_DB_PATH);
process.env.panah_DB_PATH = ISOLATED_DB_PATH;

const isolatedDb = getDatabase();
const app = createApiMiddleware();

// Setup Authenticated Personas
const adminToken = createAuthToken({
  phone: "09123333333",
  role: "admin",
  name: "مهندس علیرضا رضایی (مدیر ارشد سامانه)",
});

const doctorToken = createAuthToken({
  phone: "09122222222",
  role: "doctor",
  name: "دکتر مریم رضایی",
  doctorId: "doc-001",
});

const patientToken = createAuthToken({
  phone: "09129998877",
  role: "patient",
  name: "حاج احمد رضایی",
  patientId: "pt-phase3-patient",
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

// Global identifiers for test journey
let createdAppointmentId = "";
const futureBookingDate = toISODateString(addDays(new Date(), 3));
const futureBookingTime = "11:00";
const futureBookingEndTime = "11:30";

const rescheduleDate = toISODateString(addDays(new Date(), 4));
const rescheduleTime = "15:00";
const rescheduleEndTime = "15:30";

async function main() {
  console.log("--- USER JOURNEY A: PUBLIC WEBSITE & GUEST BOOKING ---");

  await runTest(
    "A1. Public doctor listing loads from SQLite doctors table",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/doctors",
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.doctors));
      assert.ok(
        res.body.doctors.length >= 10,
        "Expected at least 10 doctors from SQLite",
      );
      const doc1 = res.body.doctors.find(
        (d: any) => d.id === "doc-001" || d.id === "doc-1",
      );
      assert.ok(doc1, "Doctor doc-001/doc-1 must exist");
      assert.strictEqual(doc1.name, "دکتر مریم رضایی");
    },
  );

  await runTest(
    "A2. Public doctor profile endpoint returns detailed doctor information",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/doctors/doc-001",
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.doctor);
      assert.strictEqual(res.body.doctor.name, "دکتر مریم رضایی");
      assert.ok(res.body.doctor.specialty);
    },
  );

  await runTest(
    "A3. Public available slots endpoint returns unbooked slots",
    async () => {
      // Ensure test slot exists in available_slots
      isolatedDb
        .prepare(
          `
      INSERT OR IGNORE INTO available_slots (
        id, doctorId, date, startTime, endTime, visitType, status, isManual
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
        )
        .run(
          "slot-test-a",
          "doc-001",
          futureBookingDate,
          futureBookingTime,
          futureBookingEndTime,
          "video",
          "available",
          1,
        );

      const res = await testRequest({
        method: "GET",
        url: `/api/doctors/doc-001/available-slots?date=${futureBookingDate}`,
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      const slot = res.body.slots.find(
        (s: any) => s.startTime === futureBookingTime,
      );
      assert.ok(slot, "Expected test slot in available slots list");
      assert.strictEqual(slot.status, "available");
      assert.strictEqual(
        slot.appointmentId,
        undefined,
        "Public slots must not leak appointmentId",
      );
    },
  );

  await runTest(
    "A4. Guest / Patient books an appointment and slot becomes booked",
    async () => {
      const res = await testRequest({
        method: "POST",
        url: "/api/appointments",
        headers: {
          authorization: `Bearer ${patientToken}`,
        },
        body: {
          doctorId: "doc-001",
          patientId: "pt-phase3-patient",
          patientName: "حاج احمد رضایی",
          patientPhone: "09129998877",
          patientAge: 76,
          appointmentDate: futureBookingDate,
          startTime: futureBookingTime,
          endTime: futureBookingEndTime,
          visitType: "video",
          reason: "بررسی فشار خون و سرگیجه صبحگاهی",
        },
      });

      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.appointment);
      assert.strictEqual(res.body.appointment.patientName, "حاج احمد رضایی");
      createdAppointmentId = res.body.appointment.id;

      // Verify slot in SQLite marked as 'booked'
      const dbSlot = isolatedDb
        .prepare(
          `
      SELECT status, appointmentId FROM available_slots 
      WHERE doctorId IN ('doc-001', 'doc-1') AND date = ? AND startTime = ?
    `,
        )
        .get(futureBookingDate, futureBookingTime) as any;

      assert.ok(dbSlot, "Slot record must exist in DB");
      assert.strictEqual(dbSlot.status, "booked");
      assert.strictEqual(dbSlot.appointmentId, createdAppointmentId);
    },
  );

  await runTest(
    "A5. Double-booking conflict is strictly prevented",
    async () => {
      const res = await testRequest({
        method: "POST",
        url: "/api/appointments",
        headers: {
          authorization: `Bearer ${patientToken}`,
        },
        body: {
          doctorId: "doc-001",
          patientId: "pt-other-patient",
          patientName: "بیمار متداخل",
          patientPhone: "09120000000",
          appointmentDate: futureBookingDate,
          startTime: futureBookingTime,
          endTime: futureBookingEndTime,
          visitType: "video",
          reason: "نوبت متداخل",
        },
      });

      assert.strictEqual(res.status, 409, "Expected 409 Conflict status");
      assert.strictEqual(res.body.success, false);
      assert.ok(
        res.body.error.includes("تداخل"),
        "Error message must mention conflict",
      );
    },
  );

  console.log("\n--- USER JOURNEY B: PATIENT PANEL ---");

  await runTest(
    "B1. Patient appointments list returns only patient appointments",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/appointments",
        headers: {
          authorization: `Bearer ${patientToken}`,
        },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.appointments));
      const createdApt = res.body.appointments.find(
        (a: any) => a.id === createdAppointmentId,
      );
      assert.ok(createdApt, "Patient must see their newly booked appointment");
      // Ensure patient cannot see other patients' appointments
      for (const a of res.body.appointments) {
        assert.ok(
          a.patientPhone === "09129998877" ||
            a.patientId === "pt-phase3-patient",
          "Scoped appointment list must only contain patient records",
        );
      }
    },
  );

  await runTest("B2. Patient views their appointment detail", async () => {
    const res = await testRequest({
      method: "GET",
      url: `/api/appointments/${createdAppointmentId}`,
      headers: {
        authorization: `Bearer ${patientToken}`,
      },
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.appointment.id, createdAppointmentId);
    assert.strictEqual(res.body.appointment.status, "confirmed");
  });

  await runTest(
    "B3. Patient cancels appointment: status updates & slot is freed",
    async () => {
      const cancelReasonText = "بهبود علائم و برطرف شدن مشکل سرگیجه";
      const res = await testRequest({
        method: "PATCH",
        url: `/api/appointments/${createdAppointmentId}`,
        headers: {
          authorization: `Bearer ${patientToken}`,
        },
        body: {
          status: "cancelled",
          cancellationReason: cancelReasonText,
        },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.appointment.status, "cancelled");
      assert.strictEqual(
        res.body.appointment.cancellationReason,
        cancelReasonText,
      );

      // Verify slot freed in SQLite
      const dbSlot = isolatedDb
        .prepare(
          `
      SELECT status, appointmentId FROM available_slots 
      WHERE doctorId IN ('doc-001', 'doc-1') AND date = ? AND startTime = ?
    `,
        )
        .get(futureBookingDate, futureBookingTime) as any;

      assert.ok(dbSlot, "Slot record must exist");
      assert.strictEqual(
        dbSlot.status,
        "available",
        "Slot status must revert to available",
      );
      assert.strictEqual(
        dbSlot.appointmentId,
        null,
        "appointmentId must be null",
      );

      // Slot should now show up in public available slots
      const slotRes = await testRequest({
        method: "GET",
        url: `/api/doctors/doc-001/available-slots?date=${futureBookingDate}`,
      });
      const publicSlot = slotRes.body.slots.find(
        (s: any) => s.startTime === futureBookingTime,
      );
      assert.ok(publicSlot, "Freed slot must appear in public slots list");
      assert.strictEqual(publicSlot.status, "available");
    },
  );

  console.log("\n--- USER JOURNEY C: DOCTOR PANEL ---");

  // Create a fresh appointment for Doctor testing
  let docAppointmentId = "";
  await runTest(
    "C1. Setup: Doctor receives a confirmed appointment",
    async () => {
      const res = await testRequest({
        method: "POST",
        url: "/api/appointments",
        headers: {
          authorization: `Bearer ${adminToken}`,
        },
        body: {
          doctorId: "doc-001",
          patientId: "pt-phase3-patient",
          patientName: "حاج احمد رضایی",
          patientPhone: "09129998877",
          appointmentDate: futureBookingDate,
          startTime: futureBookingTime,
          endTime: futureBookingEndTime,
          visitType: "video",
          reason: "مشاوره دوره‌ای قلب سالمند",
        },
      });
      assert.strictEqual(res.status, 201);
      docAppointmentId = res.body.appointment.id;
    },
  );

  await runTest(
    "C2. Doctor fetches appointments scoped to doctorId",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/appointments",
        headers: {
          authorization: `Bearer ${doctorToken}`,
        },
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      const apt = res.body.appointments.find(
        (a: any) => a.id === docAppointmentId,
      );
      assert.ok(apt, "Doctor must see the newly booked appointment");
      for (const a of res.body.appointments) {
        assert.ok(
          a.doctorId === "doc-001" || a.doctorId === "doc-1",
          "Doctor only sees own appointments",
        );
      }
    },
  );

  await runTest(
    "C3. Doctor updates appointment status to in_progress then completed",
    async () => {
      // 1. In Progress
      const inProgressRes = await testRequest({
        method: "PATCH",
        url: `/api/appointments/${docAppointmentId}`,
        headers: {
          authorization: `Bearer ${doctorToken}`,
        },
        body: {
          status: "in_progress",
        },
      });
      assert.strictEqual(inProgressRes.status, 200);
      assert.strictEqual(inProgressRes.body.appointment.status, "in_progress");

      // 2. Completed
      const completedRes = await testRequest({
        method: "PATCH",
        url: `/api/appointments/${docAppointmentId}`,
        headers: {
          authorization: `Bearer ${doctorToken}`,
        },
        body: {
          status: "completed",
          notes: "فشار خون کنترل شد. قرص والسارتان تجویز گردید.",
        },
      });
      assert.strictEqual(completedRes.status, 200);
      assert.strictEqual(completedRes.body.appointment.status, "completed");
      assert.strictEqual(
        completedRes.body.appointment.notes,
        "فشار خون کنترل شد. قرص والسارتان تجویز گردید.",
      );
    },
  );

  await runTest(
    "C4. Doctor reschedules an appointment to a new date and time",
    async () => {
      // Create new slot for reschedule target
      isolatedDb
        .prepare(
          `
      INSERT OR IGNORE INTO available_slots (
        id, doctorId, date, startTime, endTime, visitType, status, isManual
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
        )
        .run(
          "slot-resched",
          "doc-001",
          rescheduleDate,
          rescheduleTime,
          rescheduleEndTime,
          "video",
          "available",
          1,
        );

      // Create an upcoming appointment to reschedule
      const createRes = await testRequest({
        method: "POST",
        url: "/api/appointments",
        headers: { authorization: `Bearer ${doctorToken}` },
        body: {
          doctorId: "doc-001",
          patientId: "pt-phase3-patient",
          patientName: "حاج احمد رضایی",
          patientPhone: "09129998877",
          appointmentDate: futureBookingDate,
          startTime: "16:00",
          endTime: "16:30",
          visitType: "video",
          reason: "نیاز به جابجایی",
        },
      });
      assert.strictEqual(createRes.status, 201);
      const aptToReschedule = createRes.body.appointment.id;

      const reschedRes = await testRequest({
        method: "PATCH",
        url: `/api/appointments/${aptToReschedule}`,
        headers: { authorization: `Bearer ${doctorToken}` },
        body: {
          action: "reschedule",
          newDate: rescheduleDate,
          newStartTime: rescheduleTime,
          newEndTime: rescheduleEndTime,
        },
      });

      assert.strictEqual(reschedRes.status, 200);
      assert.strictEqual(reschedRes.body.success, true);
      assert.strictEqual(
        reschedRes.body.appointment.appointmentDate,
        rescheduleDate,
      );
      assert.strictEqual(reschedRes.body.appointment.startTime, rescheduleTime);
      assert.ok(
        reschedRes.body.appointment.rescheduledFrom,
        "rescheduledFrom history must be stored",
      );
    },
  );

  await runTest(
    "C5. Doctor weekly schedule saving & blocked period management",
    async () => {
      // 1. Get current schedule
      const schedRes = await testRequest({
        method: "GET",
        url: "/api/doctors/doc-001/schedule",
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      assert.strictEqual(schedRes.status, 200);
      assert.ok(Array.isArray(schedRes.body.schedule));

      // 2. Add blocked period
      const blockedRes = await testRequest({
        method: "POST",
        url: "/api/doctors/doc-001/blocked-periods",
        headers: { authorization: `Bearer ${doctorToken}` },
        body: {
          title: "مرخصی علمی پزشک",
          type: "leave",
          startDate: toISODateString(addDays(new Date(), 10)),
          endDate: toISODateString(addDays(new Date(), 12)),
          isAllDay: true,
          reason: "شرکت در کنگره تله‌کاردیولوژی سالمندان",
        },
      });
      assert.ok(
        blockedRes.status === 200 || blockedRes.status === 201,
        "Status must be 200 or 201",
      );
      assert.strictEqual(blockedRes.body.success, true);
      assert.ok(blockedRes.body.period);
    },
  );

  console.log("\n--- USER JOURNEY D: ADMIN PANEL ---");

  await runTest(
    "D1. Admin dashboard statistics reflect real database values",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/admin/stats",
        headers: { authorization: `Bearer ${adminToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      const stats = res.body.stats;
      assert.ok(typeof stats.totalAppointments === "number");
      assert.ok(typeof stats.totalRevenue === "number");
      assert.ok(typeof stats.totalDoctors === "number");
      assert.ok(typeof stats.totalPatients === "number");
      assert.ok(stats.totalDoctors >= 10, "Expected at least 10 doctors");
      assert.ok(stats.totalPatients >= 5, "Expected at least 5 patients");
    },
  );

  await runTest(
    "D2. Admin doctors list returns enriched doctor metrics",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/admin/doctors",
        headers: { authorization: `Bearer ${adminToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.doctors));
      const doc = res.body.doctors.find(
        (d: any) => d.id === "doc-001" || d.id === "doc-1",
      );
      assert.ok(doc, "Doctor must be found");
      assert.ok(typeof doc.totalAppointments === "number");
    },
  );

  await runTest(
    "D3. Admin patients list returns patients without leaking medical notes",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/admin/patients",
        headers: { authorization: `Bearer ${adminToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.patients));
      for (const p of res.body.patients) {
        assert.strictEqual(p.clinicalNotes, undefined);
        assert.strictEqual(p.medicalHistory, undefined);
      }
    },
  );

  await runTest(
    "D4. Admin appointments monitoring returns complete list across all doctors",
    async () => {
      const res = await testRequest({
        method: "GET",
        url: "/api/admin/appointments",
        headers: { authorization: `Bearer ${adminToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.appointments));
      assert.ok(res.body.appointments.length > 0);
    },
  );

  await runTest(
    "D5. Admin can cancel appointment with system reason",
    async () => {
      // Create an appointment to cancel as admin
      const createRes = await testRequest({
        method: "POST",
        url: "/api/appointments",
        headers: { authorization: `Bearer ${adminToken}` },
        body: {
          doctorId: "doc-001",
          patientId: "pt-phase3-patient",
          patientName: "حاج احمد رضایی",
          patientPhone: "09129998877",
          appointmentDate: futureBookingDate,
          startTime: "17:00",
          endTime: "17:30",
          visitType: "video",
          reason: "نوبت آزمایشی ادمین",
        },
      });

      const aptId = createRes.body.appointment.id;

      const cancelRes = await testRequest({
        method: "DELETE",
        url: `/api/appointments/${aptId}?reason=لغو_توسط_مدیر_سیستم`,
        headers: { authorization: `Bearer ${adminToken}` },
      });

      assert.strictEqual(cancelRes.status, 200);
      assert.strictEqual(cancelRes.body.success, true);

      const checkRes = await testRequest({
        method: "GET",
        url: `/api/appointments/${aptId}`,
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(checkRes.body.appointment.status, "cancelled");
    },
  );

  console.log("\n--- CROSS-PANEL CONSISTENCY ---");

  await runTest(
    "CP1. Unified single-source-of-truth across Patient, Doctor, and Admin",
    async () => {
      // 1. Patient creates appointment
      const createRes = await testRequest({
        method: "POST",
        url: "/api/appointments",
        headers: { authorization: `Bearer ${patientToken}` },
        body: {
          doctorId: "doc-001",
          patientId: "pt-phase3-patient",
          patientName: "حاج احمد رضایی",
          patientPhone: "09129998877",
          appointmentDate: futureBookingDate,
          startTime: "18:00",
          endTime: "18:30",
          visitType: "video",
          reason: "مشاوره اضطراری قلب",
        },
      });
      assert.strictEqual(createRes.status, 201);
      const syncAptId = createRes.body.appointment.id;

      // 2. Doctor immediately sees the exact same appointment
      const docRes = await testRequest({
        method: "GET",
        url: "/api/appointments",
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      const docApt = docRes.body.appointments.find(
        (a: any) => a.id === syncAptId,
      );
      assert.ok(docApt, "Doctor must see the new appointment immediately");
      assert.strictEqual(docApt.patientName, "حاج احمد رضایی");
      assert.strictEqual(docApt.status, "confirmed");

      // 3. Admin immediately sees it
      const adminRes = await testRequest({
        method: "GET",
        url: "/api/admin/appointments",
        headers: { authorization: `Bearer ${adminToken}` },
      });
      const adminApt = adminRes.body.appointments.find(
        (a: any) => a.id === syncAptId,
      );
      assert.ok(adminApt, "Admin must see the new appointment immediately");

      // 4. Doctor changes status to in_progress
      await testRequest({
        method: "PATCH",
        url: `/api/appointments/${syncAptId}`,
        headers: { authorization: `Bearer ${doctorToken}` },
        body: { status: "in_progress" },
      });

      // 5. Patient immediately sees status as in_progress
      const patientViewRes = await testRequest({
        method: "GET",
        url: `/api/appointments/${syncAptId}`,
        headers: { authorization: `Bearer ${patientToken}` },
      });
      assert.strictEqual(patientViewRes.body.appointment.status, "in_progress");

      // 6. Patient cancels appointment
      await testRequest({
        method: "PATCH",
        url: `/api/appointments/${syncAptId}`,
        headers: { authorization: `Bearer ${patientToken}` },
        body: { status: "cancelled", cancellationReason: "بهبود حال عمومی" },
      });

      // 7. Doctor sees it cancelled
      const docAfterCancel = await testRequest({
        method: "GET",
        url: `/api/appointments/${syncAptId}`,
        headers: { authorization: `Bearer ${doctorToken}` },
      });
      assert.strictEqual(docAfterCancel.body.appointment.status, "cancelled");
      assert.strictEqual(
        docAfterCancel.body.appointment.cancellationReason,
        "بهبود حال عمومی",
      );

      // 8. Admin sees it cancelled
      const adminAfterCancel = await testRequest({
        method: "GET",
        url: `/api/appointments/${syncAptId}`,
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(adminAfterCancel.body.appointment.status, "cancelled");
    },
  );

  // Cleanup isolated test database
  closeDatabase();
  delete process.env.panah_DB_PATH;
  try {
    if (fs.existsSync(ISOLATED_DB_PATH)) {
      fs.unlinkSync(ISOLATED_DB_PATH);
    }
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
  console.error("Fatal test runner error:", err);
  process.exit(1);
});
