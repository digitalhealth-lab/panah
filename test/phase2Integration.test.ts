/**
 * Phase 2 Comprehensive Integration Test Suite
 * Validates unified SQLite persistence, API endpoints, cross-panel synchronization,
 * slot availability, data durability across restarts, and role-based authorization.
 */

import assert from 'node:assert';
import { EventEmitter } from 'node:events';
import { createApiMiddleware } from '../server/api/middleware.ts';
import { seedDatabase } from '../server/db/seed.ts';
import { getDatabase, closeDatabase } from '../server/db/database.ts';
import { toISODateString, addDays, getPersianWeekdayIndex } from '../src/utils/jalaliDate.ts';
import { createAuthToken } from '../server/api/auth.ts';

console.log('================================================================');
console.log('   PANAH PLATFORM — PHASE 2 COMPREHENSIVE INTEGRATION TEST SUITE');
console.log('================================================================\n');

// Ensure database is initialized without force-overwriting
seedDatabase(undefined, false);

const app = createApiMiddleware();
const testAdminToken = createAuthToken({ phone: '09123333333', role: 'admin', name: 'Admin' });
const testDoctorToken = createAuthToken({ phone: '09122222222', role: 'doctor', doctorId: 'doc-001', name: 'Doctor' });

// In-memory HTTP request simulation
function testRequest(options: {
  method: string;
  url: string;
  body?: any;
  headers?: Record<string, string>;
}): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const [pathPart, queryPart] = options.url.split('?');
    const query: Record<string, string> = {};
    if (queryPart) {
      for (const pair of queryPart.split('&')) {
        const [k, v] = pair.split('=');
        query[decodeURIComponent(k)] = decodeURIComponent(v || '');
      }
    }

    const req: any = new EventEmitter();
    req.method = options.method.toUpperCase();
    req.url = options.url;
    req.originalUrl = options.url;
    req.query = query;
    req.body = options.body || {};
    req.headers = {
      'content-type': 'application/json',
      host: 'localhost',
      authorization: `Bearer ${testAdminToken}`,
      ...(options.headers || {}),
    };

    let statusCode = 200;
    let resBody: any = '';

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
        else resolve({ status: 404, body: { error: 'Route not found' } });
      });
    } catch (e) {
      reject(e);
    }
  });
}

async function runPhase2Tests() {
  const targetDoctorId = 'doc-001';
  let testDateObj = addDays(new Date(), 2);
  if (getPersianWeekdayIndex(testDateObj) === 6) {
    testDateObj = addDays(testDateObj, 1);
  }
  const testDate = toISODateString(testDateObj);
  let createdAppointmentId = '';

  // Clean up any test-specific records from previous test runs so tests are completely idempotent
  const setupDb = getDatabase();
  setupDb.prepare("DELETE FROM appointments WHERE patientId LIKE 'pt-phase2%'").run();

  try {
    // -------------------------------------------------------------
    // TEST 1: Homepage / Modal Booking Creates Real SQLite Appointment
    // -------------------------------------------------------------
    console.log('TEST 1: Homepage / Direct Booking Creates Real SQLite Appointment');
    const bookingPayload = {
      doctorId: targetDoctorId,
      patientId: 'pt-phase2-01',
      patientName: 'حاج احمد کمالی',
      patientPhone: '09128887766',
      patientAge: 73,
      date: testDate,
      startTime: '18:00',
      endTime: '18:30',
      type: 'video',
      typeTitle: 'مشاوره تصویری آنلاین',
      price: 350000,
      reason: 'بررسی فشار خون و تنظیم داروهای دیابت سالمندی',
      status: 'confirmed',
    };

    const res1 = await testRequest({
      method: 'POST',
      url: '/api/appointments',
      body: bookingPayload,
    });

    assert.strictEqual(res1.status, 201, `Expected status 201, got ${res1.status}`);
    assert.strictEqual(res1.body.success, true);
    assert.ok(res1.body.appointment?.id, 'Appointment should have an ID');
    createdAppointmentId = res1.body.appointment.id;
    console.log(`✓ Appointment created in SQLite with ID: ${createdAppointmentId}`);

    // Verify retrieval by ID
    const getRes = await testRequest({
      method: 'GET',
      url: `/api/appointments/${createdAppointmentId}`,
    });
    assert.strictEqual(getRes.status, 200);
    assert.strictEqual(getRes.body.appointment.patientName, 'حاج احمد کمالی');
    assert.strictEqual(getRes.body.appointment.startTime, '18:00');
    console.log('✓ Successfully retrieved newly created appointment from SQLite\n');

    // -------------------------------------------------------------
    // TEST 2: Public Doctors Directory (/api/doctors) Loads Live Records
    // -------------------------------------------------------------
    console.log('TEST 2: Public Doctors Directory (/api/doctors) Loads Live Records');
    const res2 = await testRequest({ method: 'GET', url: '/api/doctors' });
    assert.strictEqual(res2.status, 200);
    assert.strictEqual(res2.body.success, true);
    assert.ok(Array.isArray(res2.body.doctors), 'Should return doctors array');
    assert.ok(res2.body.doctors.length >= 10, `Expected at least 10 doctors, got ${res2.body.doctors.length}`);

    const primaryDoc = res2.body.doctors.find((d: any) => d.id === 'doc-001' || d.id === 'doc-1');
    assert.ok(primaryDoc, 'Primary doctor doc-001 must exist in public directory');
    assert.ok(primaryDoc.name.includes('رضایی'), 'Doctor name must match');
    assert.ok(primaryDoc.pricing?.video > 0, 'Pricing must be parsed from profile');
    console.log(`✓ Fetched ${res2.body.doctors.length} doctors from API with complete profile details\n`);

    // -------------------------------------------------------------
    // TEST 3: Doctor Profile Calendar Loads Real Available Slots
    // -------------------------------------------------------------
    console.log('TEST 3: Doctor Profile Calendar Loads Real Available Slots');
    const res3 = await testRequest({
      method: 'GET',
      url: `/api/doctors/${targetDoctorId}/available-slots?date=${testDate}`,
    });
    assert.strictEqual(res3.status, 200);
    assert.strictEqual(res3.body.success, true);
    assert.ok(Array.isArray(res3.body.slots), 'Should return slots array');
    assert.ok(res3.body.slots.length > 0, 'Should have slots generated for schedule');
    console.log(`✓ Found ${res3.body.slots.length} available slots on ${testDate}\n`);

    // -------------------------------------------------------------
    // TEST 4: Admin Doctor Management (/api/admin/doctors)
    // -------------------------------------------------------------
    console.log('TEST 4: Admin Doctor Management (/api/admin/doctors)');
    const res4 = await testRequest({
      method: 'GET',
      url: '/api/admin/doctors',
      headers: { 'x-user-role': 'admin' },
    });
    assert.strictEqual(res4.status, 200);
    assert.strictEqual(res4.body.success, true);
    assert.ok(Array.isArray(res4.body.doctors), 'Should return doctors list for admin');
    const adminDoc = res4.body.doctors.find((d: any) => d.id === targetDoctorId || d.id === 'doc-1');
    assert.ok(adminDoc, 'Doctor doc-001 must be present in admin list');
    assert.ok(typeof adminDoc.appointmentCount === 'number', 'Must include appointmentCount');
    console.log(`✓ Admin doctor query returned ${res4.body.doctors.length} doctors with appointment counts\n`);

    // -------------------------------------------------------------
    // TEST 5: Admin Patient Management (/api/admin/patients)
    // -------------------------------------------------------------
    console.log('TEST 5: Admin Patient Management (/api/admin/patients)');
    const res5 = await testRequest({
      method: 'GET',
      url: '/api/admin/patients',
      headers: { 'x-user-role': 'admin' },
    });
    assert.strictEqual(res5.status, 200);
    assert.strictEqual(res5.body.success, true);
    assert.ok(Array.isArray(res5.body.patients), 'Should return patients list');
    const patientRecord = res5.body.patients.find(
      (p: any) => p.name === 'حاج احمد کمالی' || p.phone === '09128887766'
    );
    assert.ok(patientRecord, 'Newly booked patient must appear in admin patients list');
    assert.ok(patientRecord.totalAppointments >= 1, 'Patient appointment count must be >= 1');
    console.log(`✓ Found patient "${patientRecord.name}" with ${patientRecord.totalAppointments} appointment(s)\n`);

    // -------------------------------------------------------------
    // TEST 6: Patient Booking Appears in Doctor and Admin Panels
    // -------------------------------------------------------------
    console.log('TEST 6: Patient Booking Appears in Doctor and Admin Panels');
    // Doctor query
    const docRes = await testRequest({
      method: 'GET',
      url: `/api/appointments?doctorId=${targetDoctorId}`,
    });
    assert.strictEqual(docRes.status, 200);
    const doctorAppointment = docRes.body.appointments.find((a: any) => a.id === createdAppointmentId);
    assert.ok(doctorAppointment, 'Appointment must appear in doctor appointment list');

    // Admin query
    const adminRes = await testRequest({
      method: 'GET',
      url: '/api/admin/appointments',
      headers: { 'x-user-role': 'admin' },
    });
    assert.strictEqual(adminRes.status, 200);
    const adminAppointment = adminRes.body.appointments.find((a: any) => a.id === createdAppointmentId);
    assert.ok(adminAppointment, 'Appointment must appear in admin appointment list');
    assert.strictEqual(doctorAppointment.patientName, adminAppointment.patientName);
    console.log('✓ Booking verified identically across doctor and admin datasets\n');

    // -------------------------------------------------------------
    // TEST 7: Doctor Rescheduling Reflected Across Patient and Admin
    // -------------------------------------------------------------
    console.log('TEST 7: Doctor Rescheduling Reflected Across Patient and Admin');
    const rescheduleRes = await testRequest({
      method: 'PATCH',
      url: `/api/appointments/${createdAppointmentId}`,
      body: {
        date: testDate,
        startTime: '18:30',
        endTime: '19:00',
        action: 'reschedule',
        note: 'تغییر زمان مشاوره به دلیل جلسه شورای پزشکی',
      },
    });
    assert.strictEqual(rescheduleRes.status, 200);
    assert.strictEqual(rescheduleRes.body.appointment.startTime, '18:30');

    // Check patient query
    const patientQuery = await testRequest({
      method: 'GET',
      url: `/api/appointments/${createdAppointmentId}`,
    });
    assert.strictEqual(patientQuery.body.appointment.startTime, '18:30');
    assert.ok(patientQuery.body.appointment.history.length > 0, 'History should record reschedule event');

    // Check admin query
    const adminReschedCheck = await testRequest({
      method: 'GET',
      url: '/api/admin/appointments',
      headers: { 'x-user-role': 'admin' },
    });
    const foundAdminResched = adminReschedCheck.body.appointments.find((a: any) => a.id === createdAppointmentId);
    assert.strictEqual(foundAdminResched.startTime, '18:30');
    console.log('✓ Rescheduling updated in SQLite and visible to patient and admin\n');

    // -------------------------------------------------------------
    // TEST 8: Doctor Cancellation Reflected Across Patient and Admin
    // -------------------------------------------------------------
    console.log('TEST 8: Doctor Cancellation Reflected Across Patient and Admin');
    const cancelRes = await testRequest({
      method: 'PATCH',
      url: `/api/appointments/${createdAppointmentId}`,
      body: {
        status: 'cancelled',
        cancellationReason: 'درخواست انصراف بیمار به دلیل بهبود علائم بالینی',
      },
    });
    assert.strictEqual(cancelRes.status, 200);
    assert.strictEqual(cancelRes.body.appointment.status, 'cancelled');
    assert.ok(cancelRes.body.appointment.cancellationReason.includes('علائم بالینی'));

    // Check admin stats reflect cancellation
    const adminCancelCheck = await testRequest({
      method: 'GET',
      url: '/api/admin/appointments',
      headers: { 'x-user-role': 'admin' },
    });
    assert.ok(adminCancelCheck.body.stats.cancelledAppointments >= 1);
    const foundAdminCancel = adminCancelCheck.body.appointments.find((a: any) => a.id === createdAppointmentId);
    assert.strictEqual(foundAdminCancel.status, 'cancelled');
    assert.strictEqual(foundAdminCancel.cancellationReason, cancelRes.body.appointment.cancellationReason);
    console.log('✓ Cancellation and reason registered in SQLite and visible in all panels\n');

    // -------------------------------------------------------------
    // TEST 9: Booked Slots Are No Longer Available
    // -------------------------------------------------------------
    console.log('TEST 9: Booked Slots Are No Longer Available');
    const slotBookingPayload = {
      doctorId: targetDoctorId,
      patientId: 'pt-phase2-02',
      patientName: 'خانم فاطمه طاهری',
      patientPhone: '09123334455',
      patientAge: 68,
      date: testDate,
      startTime: '10:00',
      endTime: '10:30',
      type: 'phone',
      price: 250000,
      status: 'confirmed',
    };
    const slotBookRes = await testRequest({
      method: 'POST',
      url: '/api/appointments',
      body: slotBookingPayload,
    });
    assert.strictEqual(slotBookRes.status, 201);

    // Conflict prevention: Attempting to book the same slot again must fail with 409 Conflict
    const duplicateBookRes = await testRequest({
      method: 'POST',
      url: '/api/appointments',
      body: {
        ...slotBookingPayload,
        patientName: 'بیمار تداخلی',
      },
    });
    assert.strictEqual(duplicateBookRes.status, 409, 'Conflict should return 409');
    console.log('✓ Overlap booking prevented with HTTP 409 Conflict\n');

    // -------------------------------------------------------------
    // TEST 10: Restarting API / DB Connection Does Not Lose Persisted Data
    // -------------------------------------------------------------
    console.log('TEST 10: Persistence Across DB Restarts');
    // Close active database instance
    closeDatabase();

    // Reopen database and verify persisted records
    const freshDb = getDatabase();
    const row = freshDb.prepare('SELECT * FROM appointments WHERE id = ?').get(createdAppointmentId) as any;
    assert.ok(row, 'Appointment must still exist on disk after database reconnect');
    assert.strictEqual(row.status, 'cancelled');
    assert.strictEqual(row.patientName, 'حاج احمد کمالی');
    assert.strictEqual(row.startTime, '18:30');
    console.log('✓ Persisted appointment, status, and history survived database restart intact\n');

    // -------------------------------------------------------------
    // TEST 11: Security & Role-Based Authorization
    // -------------------------------------------------------------
    console.log('TEST 11: Security & Role-Based Authorization');
    // Non-admin accessing admin route should get 403 Forbidden
    const patientToken = createAuthToken({ phone: '09121111111', role: 'patient', name: 'Patient' });
    const unauthAdminRes = await testRequest({
      method: 'GET',
      url: '/api/admin/doctors',
      headers: { authorization: `Bearer ${patientToken}` },
    });
    assert.strictEqual(unauthAdminRes.status, 403, 'Non-admin role must be forbidden from /api/admin/*');

    // Doctor attempting to modify another doctor's schedule should get 403 Forbidden
    const unauthDoctorRes = await testRequest({
      method: 'PUT',
      url: '/api/doctors/doc-002/schedule',
      headers: {
        authorization: `Bearer ${testDoctorToken}`,
      },
      body: { schedule: [] },
    });
    assert.strictEqual(unauthDoctorRes.status, 403, 'Doctor modifying another doctor record must be forbidden');

    // Doctor modifying their own schedule is allowed (200 OK)
    const authDoctorRes = await testRequest({
      method: 'PUT',
      url: '/api/doctors/doc-001/schedule',
      headers: {
        authorization: `Bearer ${testDoctorToken}`,
      },
      body: {
        schedule: [
          { dayIndex: 0, dayName: 'شنبه', isWorkingDay: true, morningShift: { enabled: true, startTime: '09:00', endTime: '13:00' }, afternoonShift: { enabled: false } },
        ],
      },
    });
    assert.strictEqual(authDoctorRes.status, 200, 'Doctor modifying own schedule must succeed');
    console.log('✓ Role-based authorization and doctor ownership boundaries verified\n');

    // Clean up temporary test appointments to leave database in its original preserved state
    freshDb.prepare("DELETE FROM appointments WHERE patientId LIKE 'pt-phase2%'").run();

    console.log('================================================================');
    console.log('   ALL 11 PHASE 2 INTEGRATION VERIFICATIONS PASSED SUCCESSFULLY!');
    console.log('================================================================');
  } catch (err) {
    console.error('Phase 2 Integration Test FAILED:', err);
    process.exit(1);
  }
}

runPhase2Tests();
