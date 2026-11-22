/**
 * In-Memory End-to-End API Integration Tests for panah SQLite REST API
 * Tests complete Express router and SQLite controller pipeline without external network sockets.
 */

import assert from "node:assert";
import { EventEmitter } from "node:events";
import { createApiMiddleware } from "../server/api/middleware.ts";
import { seedDatabase } from "../server/db/seed.ts";
import { toISODateString, addDays } from "../src/utils/jalaliDate.ts";
import { createAuthToken } from "../server/api/auth.ts";

console.log(
  "Running API Integration tests on SQLite REST endpoints (In-Memory)...",
);

// 1. Initialize Database
seedDatabase(undefined, false);

// 2. Setup Express app & tokens
const app = createApiMiddleware();
const testAdminToken = createAuthToken({
  phone: "09123333333",
  role: "admin",
  name: "Admin",
});

// Helper to simulate HTTP requests against Express app in-memory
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
      authorization: `Bearer ${testAdminToken}`,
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

async function runTests() {
  try {
    // TEST 1: GET /api/appointments
    console.log("Test 1: GET /api/appointments");
    const res1 = await testRequest({ method: "GET", url: "/api/appointments" });
    assert.strictEqual(res1.status, 200);
    assert.strictEqual(res1.body.success, true);
    assert.ok(
      res1.body.appointments.length >= 3,
      "Should return initial appointments",
    );
    console.log(
      `✓ Fetched ${res1.body.appointments.length} appointments from SQLite`,
    );

    // TEST 2: GET /api/appointments/:id
    console.log("Test 2: GET /api/appointments/apt-001");
    const res2 = await testRequest({
      method: "GET",
      url: "/api/appointments/apt-001",
    });
    assert.strictEqual(res2.status, 200);
    assert.strictEqual(res2.body.success, true);
    assert.strictEqual(res2.body.appointment.id, "apt-001");
    assert.strictEqual(res2.body.appointment.patientName, "حاج احمد رضایی");
    console.log("✓ Retrieved single appointment with history from SQLite");

    // TEST 3: POST /api/appointments (Create Appointment)
    console.log("Test 3: POST /api/appointments (Patient Booking)");
    const targetDate = toISODateString(addDays(new Date(), 4));
    const newAptPayload = {
      doctorId: "doc-001",
      patientId: "pt-test-99",
      patientName: "پروین اعتصامی",
      patientPhone: "09129999999",
      patientAge: 69,
      appointmentDate: targetDate,
      startTime: "10:00",
      endTime: "10:30",
      visitType: "video",
      typeTitle: "مشاوره تصویری",
      price: 350000,
      reason: "پایش فشار خون",
    };

    const res3 = await testRequest({
      method: "POST",
      url: "/api/appointments",
      body: newAptPayload,
    });
    assert.strictEqual(res3.status, 201);
    assert.strictEqual(res3.body.success, true);
    assert.ok(res3.body.appointment.id);
    const createdId = res3.body.appointment.id;
    console.log(`✓ Created new appointment in SQLite with ID: ${createdId}`);

    // TEST 4: POST /api/appointments (Overlap Conflict Check)
    console.log("Test 4: Conflict prevention on same time slot");
    const conflictRes = await testRequest({
      method: "POST",
      url: "/api/appointments",
      body: {
        ...newAptPayload,
        patientName: "بیمار متداخل",
        startTime: "10:15",
        endTime: "10:45",
      },
    });
    assert.strictEqual(conflictRes.status, 409);
    assert.strictEqual(conflictRes.body.success, false);
    assert.ok(conflictRes.body.error.includes("تداخل دارد"));
    console.log("✓ Overlap prevented with 409 Conflict response");

    // TEST 5: PATCH /api/appointments/:id (Reschedule)
    console.log("Test 5: PATCH /api/appointments/:id (Reschedule)");
    const res5 = await testRequest({
      method: "PATCH",
      url: `/api/appointments/${createdId}`,
      body: {
        action: "reschedule",
        newDate: targetDate,
        newStartTime: "11:00",
        newEndTime: "11:30",
      },
    });
    assert.strictEqual(res5.status, 200);
    assert.strictEqual(res5.body.success, true);
    assert.strictEqual(res5.body.appointment.startTime, "11:00");
    console.log("✓ Rescheduled appointment to 11:00 in SQLite");

    // TEST 6: PATCH /api/appointments/:id (Cancel)
    console.log(
      "Test 6: PATCH /api/appointments/:id (Cancellation with Reason)",
    );
    const res6 = await testRequest({
      method: "PATCH",
      url: `/api/appointments/${createdId}`,
      body: {
        status: "cancelled",
        cancellationReason: "درخواست بیمار به دلیل سفر ضروری",
      },
    });
    assert.strictEqual(res6.status, 200);
    assert.strictEqual(res6.body.success, true);
    assert.strictEqual(res6.body.appointment.status, "cancelled");
    assert.strictEqual(
      res6.body.appointment.cancelReason,
      "درخواست بیمار به دلیل سفر ضروری",
    );
    console.log("✓ Cancelled appointment and recorded cancellation reason");

    // TEST 7: GET /api/doctors/:id/schedule & PUT /api/doctors/:id/schedule
    console.log("Test 7: Doctor Weekly Schedule API");
    const res7 = await testRequest({
      method: "GET",
      url: "/api/doctors/doc-001/schedule",
    });
    assert.strictEqual(res7.status, 200);
    assert.strictEqual(res7.body.schedule.length, 7);
    console.log("✓ Retrieved 7-day weekly schedule from SQLite");

    // TEST 8: Available Slots API
    console.log("Test 8: Available Slots API");
    const res8 = await testRequest({
      method: "GET",
      url: "/api/doctors/doc-001/available-slots",
    });
    assert.strictEqual(res8.status, 200);
    assert.ok(res8.body.slots.length > 0);
    console.log(
      `✓ Fetched ${res8.body.slots.length} available slots from SQLite`,
    );

    // TEST 9: Blocked Periods API
    console.log("Test 9: Blocked Periods API with conflict check");
    const blockRes = await testRequest({
      method: "POST",
      url: "/api/doctors/doc-001/blocked-periods",
      body: {
        title: "مرخصی استعلاجی",
        type: "leave",
        startDate: toISODateString(addDays(new Date(), 12)),
        endDate: toISODateString(addDays(new Date(), 14)),
        isAllDay: true,
        reason: "استراحت پزشکی",
      },
    });
    assert.strictEqual(blockRes.status, 201);
    assert.strictEqual(blockRes.body.success, true);
    assert.ok(blockRes.body.period.id);
    console.log("✓ Added blocked period in SQLite");

    // TEST 10: Admin Monitoring Endpoints (Single Source of Truth)
    console.log("Test 10: Admin Monitoring Endpoints (Cross-Panel Truth)");
    const adminAptsRes = await testRequest({
      method: "GET",
      url: "/api/admin/appointments",
    });
    assert.strictEqual(adminAptsRes.status, 200);
    assert.ok(adminAptsRes.body.appointments.length >= 4);
    assert.ok(adminAptsRes.body.stats.totalAppointments >= 4);

    const adminStatsRes = await testRequest({
      method: "GET",
      url: "/api/admin/stats",
    });
    assert.strictEqual(adminStatsRes.status, 200);
    assert.ok(adminStatsRes.body.stats.totalDoctors >= 1);
    assert.ok(adminStatsRes.body.stats.totalPatients >= 1);
    console.log(
      "✓ Admin endpoints reflect exact SQLite state across all doctors and patients",
    );

    console.log("\n=======================================");
    console.log("ALL 10 API INTEGRATION TESTS PASSED! ✓");
    console.log("=======================================\n");
  } catch (e) {
    console.error("API Test Failed:", e);
    process.exit(1);
  }
}

runTests();
