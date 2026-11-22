import assert from 'node:assert';
import {
  gregorianToJalali,
  jalaliToGregorian,
  formatPersianDate,
  getPersianWeekdayIndex,
  isTimeIntervalOverlap,
  timeToMinutes,
  minutesToTime,
  toISODateString,
  addDays,
} from '../src/utils/jalaliDate';
import { AppointmentService, DEFAULT_WEEKLY_SCHEDULE, DEFAULT_VISIT_TYPES } from '../src/services/appointmentService';

// Mock browser localStorage and window in node environment
const memoryStore: Record<string, string> = {};
(global as any).window = {
  dispatchEvent: () => true,
};
(global as any).Event = class Event {};
(global as any).localStorage = {
  getItem: (key: string) => memoryStore[key] || null,
  setItem: (key: string, val: string) => {
    memoryStore[key] = String(val);
  },
  removeItem: (key: string) => {
    delete memoryStore[key];
  },
  clear: () => {
    for (const k of Object.keys(memoryStore)) delete memoryStore[k];
  },
};

console.log('Running test suite for Appointment & Calendar module...');

// 1. Jalali Date Tests
console.log('Test 1: Jalali date conversions');
const [jy, jm, jd] = gregorianToJalali(2026, 11, 21);
assert.strictEqual(jy, 1405);
assert.strictEqual(jm, 8);
assert.strictEqual(jd, 30);

const [gy, gm, gd] = jalaliToGregorian(1405, 8, 30);
assert.strictEqual(gy, 2026);
assert.strictEqual(gm, 11);
assert.strictEqual(gd, 21);

// Weekday test: 2026-11-21 is Saturday, should be index 0 (شنبه)
const testDate = new Date(2026, 10, 21); // Nov is month 10 (0-indexed)
assert.strictEqual(getPersianWeekdayIndex(testDate), 0);

// Time intervals overlap tests
assert.strictEqual(isTimeIntervalOverlap('09:00', '10:00', '09:30', '10:30'), true);
assert.strictEqual(isTimeIntervalOverlap('09:00', '10:00', '10:00', '11:00'), false);
assert.strictEqual(isTimeIntervalOverlap('09:00', '10:00', '08:00', '09:00'), false);
assert.strictEqual(isTimeIntervalOverlap('09:00', '10:00', '08:30', '10:30'), true);

console.log('✓ Jalali date math passed');

// 2. Service Initialization
console.log('Test 2: AppointmentService initialization');
AppointmentService.init('doc-001');
const appointments = AppointmentService.getAppointments('doc-001', { timeframe: 'all' });
assert.ok(appointments.length >= 3, 'Should seed initial mock appointments');
console.log(`✓ Seeded ${appointments.length} initial appointments`);

// 3. Weekly schedule & Visit types
console.log('Test 3: Weekly schedule & visit types retrieval');
const weekly = AppointmentService.getWeeklySchedule('doc-001');
assert.strictEqual(weekly.length, 7);
assert.strictEqual(weekly[0].dayName, 'شنبه');
assert.strictEqual(weekly[6].enabled, false); // جمعه تعطیل

const visitTypes = AppointmentService.getVisitTypes('doc-001');
assert.strictEqual(visitTypes.length, 5);
assert.strictEqual(visitTypes[0].id, 'video');
console.log('✓ Weekly schedule & visit types validated');

// 4. Automatic Slot Generation
console.log('Test 4: Automatic slot generation');
const allSlotsBefore = AppointmentService.getAvailableSlots('doc-001');
assert.ok(allSlotsBefore.length > 0, 'Should have initial slots generated during init');

// Generate additional slots for a future window (e.g. 5 weeks from now)
const futureDate = toISODateString(addDays(new Date(), 25));
const genResult = AppointmentService.generateSlotsFromSchedule('doc-001', futureDate, 2);
assert.ok(genResult.totalSlots >= allSlotsBefore.length, 'Total slots should increase or match');
const allSlotsAfter = AppointmentService.getAvailableSlots('doc-001');
assert.ok(allSlotsAfter.length > 0);
console.log(`✓ Total available slots verified: ${allSlotsAfter.length}`);

// 5. Atomic Appointment Creation with Conflict Prevention
console.log('Test 5: Conflict prevention and atomic creation');
const targetDate = toISODateString(addDays(new Date(), 5));
const createResult1 = AppointmentService.createAppointment({
  doctorId: 'doc-001',
  patientId: 'test-patient-1',
  patientName: 'علی محمدی',
  patientAge: 65,
  patientPhone: '09120000001',
  date: targetDate,
  startTime: '10:00',
  endTime: '10:30',
  type: 'video',
  typeTitle: 'مشاوره تصویری',
  price: 350000,
  reason: 'کنترل قند ناشتا',
  meetLink: 'https://meet.jit.si/Panah-Doctor-doc-001',
  status: 'confirmed',
});
assert.strictEqual(createResult1.success, true);
assert.ok(createResult1.appointment?.id);

// Attempt conflicting booking in the same interval
const createResult2 = AppointmentService.createAppointment({
  doctorId: 'doc-001',
  patientId: 'test-patient-2',
  patientName: 'سارا رضایی',
  patientAge: 70,
  patientPhone: '09120000002',
  date: targetDate,
  startTime: '10:15',
  endTime: '10:45',
  type: 'video',
  typeTitle: 'مشاوره تصویری',
  price: 350000,
  reason: 'تداخل آزمایشی',
  meetLink: 'https://meet.jit.si/Panah-Doctor-doc-001',
  status: 'confirmed',
});
assert.strictEqual(createResult2.success, false, 'Should reject conflicting appointment');
assert.ok(createResult2.error?.includes('تداخل دارد'));
console.log('✓ Overlapping booking prevented');

// 6. Appointment Reschedule
console.log('Test 6: Reschedule appointment');
const rescheduleRes = AppointmentService.rescheduleAppointment(
  createResult1.appointment!.id,
  targetDate,
  '11:00',
  '11:30'
);
assert.strictEqual(rescheduleRes.success, true);
const updatedApt = AppointmentService.getAppointmentById(createResult1.appointment!.id);
assert.strictEqual(updatedApt?.startTime, '11:00');
assert.strictEqual(updatedApt?.rescheduledFrom?.startTime, '10:00');
console.log('✓ Appointment rescheduled cleanly');

// 7. Holiday / Blocked Period & Safety Warning
console.log('Test 7: Holiday & blocked hours with booking warning');
const blockDate = targetDate;
const warningCheck = AppointmentService.checkBookingsInBlockedRange(
  'doc-001',
  blockDate,
  blockDate,
  '10:30',
  '11:30',
  false
);
assert.strictEqual(warningCheck.length, 1);
assert.strictEqual(warningCheck[0].patientName, 'علی محمدی');

const blockRes = AppointmentService.addBlockedPeriod({
  doctorId: 'doc-001',
  title: 'جلسه بازآموزی نظام پزشکی',
  type: 'blocked_slot',
  startDate: blockDate,
  endDate: blockDate,
  startTime: '10:30',
  endTime: '12:00',
  isAllDay: false,
  reason: 'عدم حضور در مطب',
});
assert.strictEqual(blockRes.success, true);
assert.strictEqual(blockRes.affectedAppointments.length, 1);
console.log('✓ Blocked period with conflict detection validated');

// 8. Cancellation with Reason
console.log('Test 8: Appointment cancellation with reason');
const cancelRes = AppointmentService.updateAppointmentStatus(
  createResult1.appointment!.id,
  'cancelled',
  { cancelReason: 'درخواست بیمار به دلیل تداخل با آزمایشگاه' }
);
assert.strictEqual(cancelRes, true);
const cancelledApt = AppointmentService.getAppointmentById(createResult1.appointment!.id);
assert.strictEqual(cancelledApt?.status, 'cancelled');
assert.strictEqual(cancelledApt?.cancelReason, 'درخواست بیمار به دلیل تداخل با آزمایشگاه');
console.log('✓ Appointment cancelled with reason recorded');

// 9. Manual Slot Addition and Deletion
console.log('Test 9: Manual slot addition and deletion');
const manualDate = toISODateString(addDays(new Date(), 10));
const manualRes = AppointmentService.addManualSlot({
  doctorId: 'doc-001',
  date: manualDate,
  startTime: '13:00',
  endTime: '13:30',
  type: 'in_person',
});
assert.strictEqual(manualRes.success, true);
assert.ok(manualRes.slot?.id);

const slotsOnManualDate = AppointmentService.getAvailableSlots('doc-001', manualDate);
assert.ok(slotsOnManualDate.some((s) => s.id === manualRes.slot!.id));

// Remove manual slot
const removeRes = AppointmentService.removeSlot(manualRes.slot!.id);
assert.strictEqual(removeRes.success, true);
console.log('✓ Manual slot addition and deletion validated');

// 10. Search and Filtering
console.log('Test 10: Appointment search and multi-criteria filtering');
const searchByName = AppointmentService.getAppointments('doc-001', { searchQuery: 'احمد' });
assert.ok(searchByName.length >= 1, 'Should find appointments with patient name احمد');

const cancelledList = AppointmentService.getAppointments('doc-001', { timeframe: 'cancelled' });
assert.ok(cancelledList.some((a) => a.id === createResult1.appointment!.id));
console.log('✓ Search and filtering criteria validated');

console.log('\n=======================================');
console.log('ALL 10 MODULE LOGIC TESTS PASSED SUCCESSFULLY! ✓');
console.log('=======================================\n');
