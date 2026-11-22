/**
 * Doctor Appointment & Schedule Management Service
 * Connected to SQLite REST API as the Single Source of Truth.
 * 
 * Features:
 * - End-to-end API integration with /api/appointments, /api/doctors, /api/admin
 * - Real-time synchronization across Patient, Doctor, and Admin panels
 * - Cross-tab event broadcasting (panah-appointments-updated & BroadcastChannel)
 * - Cache-backed synchronous getters with asynchronous API synchronization
 */

import {
  toISODateString,
  formatPersianDate,
  parseISODate,
  addDays,
  getPersianWeekdayIndex,
  timeToMinutes,
  minutesToTime,
  isTimeIntervalOverlap,
  isDateInPast,
} from '../utils/jalaliDate.ts';
import { MOCK_APPOINTMENTS, Appointment as LegacyAppointment } from '../data/mockData.ts';
import { getDoctorJitsiRoomUrl } from '../utils/meetingService.js';
import { api } from './apiClient.ts';

export type AppointmentStatus =
  | 'pending_confirmation' // در انتظار تأیید
  | 'confirmed' // تأیید شده
  | 'in_waiting' // در حال انتظار
  | 'in_progress' // در حال انجام
  | 'completed' // انجام شده
  | 'cancelled' // لغو شده
  | 'no_show'; // عدم مراجعه

export type VisitType = 'in_person' | 'video' | 'phone' | 'text' | 'vip';

export interface Appointment {
  id: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientPhone: string;
  doctorName?: string;
  doctorSpecialty?: string;
  date: string; // YYYY-MM-DD
  appointmentDate?: string;
  dateFormatted: string; // Persian formatted date
  startTime: string; // "09:00"
  endTime: string; // "09:30"
  type: VisitType;
  visitType?: VisitType;
  typeTitle: string;
  price: number;
  reason: string;
  meetLink: string;
  meetingLink?: string;
  status: AppointmentStatus;
  cancelReason?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  rescheduledFrom?: { date: string; startTime: string; endTime: string };
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DayTimeSlot {
  id: string;
  startTime: string; // "09:00"
  endTime: string; // "12:00"
  breakMinutes: number; // 0, 10, 15
  allowedTypes: VisitType[];
}

export interface WeeklyDaySchedule {
  dayIndex: number; // 0 (شنبه) to 6 (جمعه)
  dayName: string;
  enabled: boolean;
  slots: DayTimeSlot[];
}

export interface VisitTypeConfig {
  id: VisitType;
  title: string;
  enabled: boolean;
  durationMinutes: number;
  price: number;
  capacity: number;
  description: string;
}

export interface BlockedPeriod {
  id: string;
  doctorId: string;
  title: string;
  type: 'holiday' | 'leave' | 'blocked_slot' | 'custom_exception';
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  startTime?: string; // "14:00"
  endTime?: string; // "17:00"
  isAllDay: boolean;
  reason: string;
  createdAt: string;
}

export interface AvailableSlot {
  id: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  dateFormatted: string;
  startTime: string;
  endTime: string;
  type: VisitType;
  visitType?: VisitType;
  typeTitle: string;
  durationMinutes: number;
  isManual: boolean;
  isBooked: boolean;
  appointmentId?: string;
  isBlocked?: boolean;
}

export const APPOINTMENTS_UPDATED_EVENT = 'panah-appointments-updated';
const BROADCAST_CHANNEL_NAME = 'panah_appointment_sync';

// Global BroadcastChannel instance for cross-tab synchronization
let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    broadcastChannel.onmessage = async (e) => {
      if (e.data?.type === 'appointments_updated') {
        // Hydrate local cache quietly from server when notified by another tab
        await AppointmentService.refreshFromApi();
        // Notify local components in this window
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event(APPOINTMENTS_UPDATED_EVENT));
        }
      }
    };
  } catch (e) {
    // Ignore channel creation error
  }
}

// In-Memory Cache (Hydrated from SQLite API)
let memoryAppointments: Appointment[] = [];
let memoryWeeklySchedule: WeeklyDaySchedule[] = [];
let memoryVisitTypes: VisitTypeConfig[] = [];
let memoryBlockedPeriods: BlockedPeriod[] = [];
let memoryAvailableSlots: AvailableSlot[] = [];
let isInitialized = false;

// Default Visit Types
export const DEFAULT_VISIT_TYPES: VisitTypeConfig[] = [
  {
    id: 'video',
    title: 'مشاوره تصویری',
    enabled: true,
    durationMinutes: 30,
    price: 350000,
    capacity: 1,
    description: 'مشاوره ویدیویی امن با کیفیت بالا جهت بررسی وضعیت چهره، تکلم و داروهای سالمند',
  },
  {
    id: 'phone',
    title: 'مشاوره تلفنی',
    enabled: true,
    durationMinutes: 15,
    price: 280000,
    capacity: 1,
    description: 'تماس تلفنی مستقیم پزشک برای بررسی نتایج آزمایش و تنظیم دوز دارو',
  },
  {
    id: 'in_person',
    title: 'مشاوره حضوری در مطب',
    enabled: true,
    durationMinutes: 45,
    price: 450000,
    capacity: 1,
    description: 'معاینه دقیق بالینی و فیزیکی در کلینیک تخصصی بدون معطلی',
  },
  {
    id: 'text',
    title: 'مشاوره آنلاین متنی',
    enabled: true,
    durationMinutes: 20,
    price: 180000,
    capacity: 1,
    description: 'پرسش و پاسخ متنی جهت پیگیری سریع و سوالات دارویی غیر اورژانسی',
  },
  {
    id: 'vip',
    title: 'مشاوره ویژه VIP',
    enabled: true,
    durationMinutes: 60,
    price: 600000,
    capacity: 1,
    description: 'چکاپ جامع چندتخصصی و مشاوره اختصاصی همراه با پشتیبانی ۲۴ ساعته',
  },
];

// Default Weekly Schedule (Saturday to Friday)
export const DEFAULT_WEEKLY_SCHEDULE: WeeklyDaySchedule[] = [
  {
    dayIndex: 0,
    dayName: 'شنبه',
    enabled: true,
    slots: [
      {
        id: 'slot-sat-1',
        startTime: '09:00',
        endTime: '12:00',
        breakMinutes: 10,
        allowedTypes: ['video', 'phone', 'in_person'],
      },
      {
        id: 'slot-sat-2',
        startTime: '16:00',
        endTime: '19:00',
        breakMinutes: 10,
        allowedTypes: ['video', 'phone'],
      },
    ],
  },
  {
    dayIndex: 1,
    dayName: 'یکشنبه',
    enabled: true,
    slots: [
      {
        id: 'slot-sun-1',
        startTime: '10:00',
        endTime: '13:00',
        breakMinutes: 10,
        allowedTypes: ['video', 'in_person'],
      },
      {
        id: 'slot-sun-2',
        startTime: '17:00',
        endTime: '20:00',
        breakMinutes: 10,
        allowedTypes: ['phone', 'video'],
      },
    ],
  },
  {
    dayIndex: 2,
    dayName: 'دوشنبه',
    enabled: true,
    slots: [
      {
        id: 'slot-mon-1',
        startTime: '09:00',
        endTime: '13:00',
        breakMinutes: 10,
        allowedTypes: ['video', 'phone', 'in_person'],
      },
    ],
  },
  {
    dayIndex: 3,
    dayName: 'سه‌شنبه',
    enabled: true,
    slots: [
      {
        id: 'slot-tue-1',
        startTime: '15:00',
        endTime: '19:00',
        breakMinutes: 10,
        allowedTypes: ['video', 'phone', 'vip'],
      },
    ],
  },
  {
    dayIndex: 4,
    dayName: 'چهارشنبه',
    enabled: true,
    slots: [
      {
        id: 'slot-wed-1',
        startTime: '09:00',
        endTime: '12:00',
        breakMinutes: 10,
        allowedTypes: ['video', 'phone'],
      },
      {
        id: 'slot-wed-2',
        startTime: '16:00',
        endTime: '19:00',
        breakMinutes: 10,
        allowedTypes: ['in_person', 'vip'],
      },
    ],
  },
  {
    dayIndex: 5,
    dayName: 'پنجشنبه',
    enabled: true,
    slots: [
      {
        id: 'slot-thu-1',
        startTime: '09:00',
        endTime: '13:00',
        breakMinutes: 15,
        allowedTypes: ['video', 'phone'],
      },
    ],
  },
  {
    dayIndex: 6,
    dayName: 'جمعه',
    enabled: false,
    slots: [],
  },
];

function emitChange() {
  if (typeof window !== 'undefined') {
    // Dispatch local custom event for same-window reactive components
    window.dispatchEvent(new Event(APPOINTMENTS_UPDATED_EVENT));
    try {
      broadcastChannel?.postMessage({ type: 'appointments_updated', timestamp: Date.now() });
    } catch {
      // Ignore broadcast error
    }
  }
}

// Convert legacy appointment data for fallback
function migrateLegacyAppointment(legacy: LegacyAppointment, index: number): Appointment {
  const todayStr = toISODateString(new Date());
  const yesterdayStr = toISODateString(addDays(new Date(), -1));
  const tomorrowStr = toISODateString(addDays(new Date(), 1));

  let dateStr = todayStr;
  if (legacy.date?.includes('دیروز')) {
    dateStr = yesterdayStr;
  } else if (legacy.date?.includes('فردا')) {
    dateStr = tomorrowStr;
  }

  let status: AppointmentStatus = 'confirmed';
  if (legacy.status === 'in-progress' || (legacy as any).status === 'in_progress') status = 'in_progress';
  else if (legacy.status === 'completed') status = 'completed';
  else if (legacy.status === 'cancelled') status = 'cancelled';

  const rawTime = legacy.time || '17:00';
  const cleanTime = rawTime.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const [h, m] = cleanTime.split(':').map(Number);
  const startTime = `${String(h || 17).padStart(2, '0')}:${String(m || 0).padStart(2, '0')}`;
  const startMinutes = (h || 17) * 60 + (m || 0);
  const endTime = minutesToTime(startMinutes + 30);

  const type: VisitType = legacy.type === 'phone' ? 'phone' : 'video';

  return {
    id: legacy.id || `apt-legacy-${index + 1}`,
    doctorId: legacy.doctorId || 'doc-001',
    patientId: legacy.patientId || `pt-${index + 1}`,
    patientName: legacy.patientName,
    patientAge: legacy.patientAge || 70,
    patientPhone: '0912' + String(1000000 + index * 12345),
    date: dateStr,
    appointmentDate: dateStr,
    dateFormatted: formatPersianDate(dateStr, 'full'),
    startTime,
    endTime,
    type,
    typeTitle: legacy.typeTitle || (type === 'video' ? 'مشاوره تصویری مستقیم' : 'مشاوره تلفنی'),
    price: type === 'video' ? 350000 : 280000,
    reason: legacy.reason || 'بررسی وضعیت عمومی و معاینه دوره‌ای',
    meetLink: legacy.meetLink || getDoctorJitsiRoomUrl(legacy.doctorId || 'doc-001'),
    status,
    createdAt: new Date().toISOString(),
  };
}

export class AppointmentService {
  private static refreshPromise: Promise<void> | null = null;
  private static lastRefreshTime = 0;
  private static initializedDoctorId: string | null = null;

  /**
   * Initializes local state and syncs with SQLite REST API (strictly idempotent)
   */
  public static async init(doctorId: string = 'doc-001'): Promise<void> {
    if (this.initializedDoctorId === doctorId && memoryAppointments.length > 0) {
      return;
    }
    this.initializedDoctorId = doctorId;

    if (memoryAppointments.length === 0) {
      memoryAppointments = MOCK_APPOINTMENTS.map((item, idx) => migrateLegacyAppointment(item, idx));
      memoryWeeklySchedule = DEFAULT_WEEKLY_SCHEDULE;
      memoryVisitTypes = DEFAULT_VISIT_TYPES;
    }

    if (memoryAvailableSlots.length === 0) {
      this.generateSlotsFromSchedule(doctorId, toISODateString(new Date()), 3);
    }

    if (typeof window !== 'undefined' && window.location) {
      await this.refreshFromApi(doctorId);
    }
  }

  /**
   * Refreshes all caches directly from SQLite REST API with in-flight deduplication & throttling
   */
  public static async refreshFromApi(doctorId: string = 'doc-001', force: boolean = false): Promise<void> {
    const now = Date.now();
    // Throttle rapid calls within 2000ms unless forced
    if (!force && this.lastRefreshTime > 0 && now - this.lastRefreshTime < 2000) {
      return;
    }

    // In-flight lock: return active promise if already pending
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const [aptRes, schedRes, typesRes, slotsRes, blockedRes] = await Promise.all([
          api.get('/appointments'),
          api.get(`/doctors/${doctorId}/schedule`),
          api.get(`/doctors/${doctorId}/visit-types`),
          api.get(`/doctors/${doctorId}/available-slots`),
          api.get(`/doctors/${doctorId}/blocked-periods`),
        ]);

        if (aptRes.success && Array.isArray(aptRes.appointments)) {
          memoryAppointments = aptRes.appointments.map((a: any) => ({
            ...a,
            date: a.appointmentDate || a.date,
            type: a.visitType || a.type,
            meetLink: a.meetingLink || a.meetLink,
            cancelReason: a.cancellationReason || a.cancelReason,
          }));
        }

        if (schedRes.success && Array.isArray(schedRes.schedule) && schedRes.schedule.length > 0) {
          memoryWeeklySchedule = schedRes.schedule;
        }

        if (typesRes.success && Array.isArray(typesRes.visitTypes) && typesRes.visitTypes.length > 0) {
          memoryVisitTypes = typesRes.visitTypes;
        }

        if (slotsRes.success && Array.isArray(slotsRes.slots)) {
          memoryAvailableSlots = slotsRes.slots;
        }

        if (blockedRes.success && Array.isArray(blockedRes.periods)) {
          memoryBlockedPeriods = blockedRes.periods;
        }

        this.lastRefreshTime = Date.now();
      } catch (err) {
        console.warn('Could not refresh from API server, maintaining memory cache:', err);
      }
    })().finally(() => {
      this.refreshPromise = null;
    });

    return this.refreshPromise;
  }

  // ==========================================
  // 1. APPOINTMENTS MANAGEMENT
  // ==========================================

  public static getAppointments(
    doctorId: string = 'doc-001',
    options?: {
      timeframe?: 'all' | 'today' | 'upcoming' | 'past' | 'cancelled';
      type?: VisitType | 'all';
      status?: AppointmentStatus | 'all';
      searchQuery?: string;
      date?: string;
      patientId?: string;
    }
  ): Appointment[] {
    const todayStr = toISODateString(new Date());

    return memoryAppointments.filter((apt) => {
      // Doctor filter
      if (apt.doctorId && doctorId && doctorId !== 'all') {
        const cleanApt = apt.doctorId.replace(/[^0-9]/g, '');
        const cleanDoc = doctorId.replace(/[^0-9]/g, '');
        if (cleanApt !== cleanDoc) return false;
      }

      // Patient filter
      if (options?.patientId && options.patientId !== 'all') {
        if (apt.patientId !== options.patientId) return false;
      }

      // Timeframe filter
      if (options?.timeframe && options.timeframe !== 'all') {
        const aptDate = apt.date || apt.appointmentDate || '';
        if (options.timeframe === 'cancelled') {
          if (apt.status !== 'cancelled') return false;
        } else if (options.timeframe === 'today') {
          if (aptDate !== todayStr || apt.status === 'cancelled') return false;
        } else if (options.timeframe === 'upcoming') {
          if (apt.status === 'cancelled') return false;
          if (aptDate < todayStr) return false;
        } else if (options.timeframe === 'past') {
          if (apt.status === 'cancelled') return false;
          const isPast = aptDate < todayStr || (aptDate === todayStr && isDateInPast(aptDate, apt.startTime));
          if (!isPast && apt.status !== 'completed' && apt.status !== 'no_show') return false;
        }
      }

      // Type filter
      if (options?.type && options.type !== 'all') {
        if (apt.type !== options.type && apt.visitType !== options.type) return false;
      }

      // Status filter
      if (options?.status && options.status !== 'all') {
        if (apt.status !== options.status) return false;
      }

      // Specific date
      if (options?.date) {
        if ((apt.date || apt.appointmentDate) !== options.date) return false;
      }

      // Search query
      if (options?.searchQuery && options.searchQuery.trim()) {
        const q = options.searchQuery.trim().toLowerCase();
        const matchesName = apt.patientName?.toLowerCase().includes(q);
        const matchesPhone = apt.patientPhone?.toLowerCase().includes(q);
        const matchesReason = apt.reason?.toLowerCase().includes(q);
        const matchesDoctor = apt.doctorName?.toLowerCase().includes(q);
        if (!matchesName && !matchesPhone && !matchesReason && !matchesDoctor) return false;
      }

      return true;
    }).sort((a, b) => {
      const dateA = a.date || a.appointmentDate || '';
      const dateB = b.date || b.appointmentDate || '';
      if (dateA !== dateB) return dateA.localeCompare(dateB);
      return a.startTime.localeCompare(b.startTime);
    });
  }

  public static async fetchAppointments(
    doctorId: string = 'doc-001',
    options?: any
  ): Promise<Appointment[]> {
    await this.refreshFromApi(doctorId);
    return this.getAppointments(doctorId, options);
  }

  public static getAppointmentById(id: string): Appointment | null {
    return memoryAppointments.find((apt) => apt.id === id) || null;
  }

  /**
   * Safe server-backed atomic appointment creation
   */
  public static createAppointment(data: Omit<Appointment, 'id' | 'createdAt' | 'dateFormatted'>): {
    success: boolean;
    appointment?: Appointment;
    error?: string;
  } {
    // 1. Client-side optimistic check
    if (isDateInPast(data.date, data.startTime)) {
      return { success: false, error: 'امکان ثبت نوبت در زمان‌های گذشته وجود ندارد.' };
    }

    const conflict = memoryAppointments.find(
      (a) =>
        a.doctorId === data.doctorId &&
        a.date === data.date &&
        a.status !== 'cancelled' &&
        isTimeIntervalOverlap(a.startTime, a.endTime, data.startTime, data.endTime)
    );

    if (conflict) {
      return {
        success: false,
        error: `این زمان با نوبت قبلی (${conflict.patientName} ساعت ${conflict.startTime}) تداخل دارد.`,
      };
    }

    const newAppointment: Appointment = {
      ...data,
      id: `apt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      dateFormatted: formatPersianDate(data.date, 'full'),
      createdAt: new Date().toISOString(),
    };

    // Update memory
    memoryAppointments.push(newAppointment);
    emitChange();

    // Send async POST to SQLite REST API
    if (typeof window !== 'undefined') {
      api.post('/appointments', {
        ...newAppointment,
        appointmentDate: newAppointment.date,
        visitType: newAppointment.type,
      }).then((res) => {
        if (!res.success) {
          console.error('API create appointment failed:', res.error);
        } else if (res.appointment) {
          // Replace with DB authoritative object
          const idx = memoryAppointments.findIndex((a) => a.id === newAppointment.id);
          if (idx !== -1) {
            memoryAppointments[idx] = res.appointment;
          }
        }
      }).catch((err) => {
        console.error('Network error creating appointment:', err);
      });
    }

    return { success: true, appointment: newAppointment };
  }

  /**
   * Updates status with SQLite persistence
   */
  public static updateAppointmentStatus(
    id: string,
    newStatus: AppointmentStatus,
    extra?: { cancelReason?: string; notes?: string }
  ): boolean {
    const index = memoryAppointments.findIndex((a) => a.id === id);
    if (index === -1) return false;

    const apt = memoryAppointments[index];
    apt.status = newStatus;
    apt.updatedAt = new Date().toISOString();

    if (newStatus === 'cancelled') {
      apt.cancelReason = extra?.cancelReason || 'لغو توسط پزشک';
      apt.cancellationReason = apt.cancelReason;
      apt.cancelledAt = new Date().toISOString();
    }
    if (extra?.notes) apt.notes = extra.notes;

    memoryAppointments[index] = apt;
    emitChange();

    // Call SQLite REST API
    if (typeof window !== 'undefined') {
      api.patch(`/appointments/${id}`, {
        status: newStatus,
        cancellationReason: apt.cancelReason,
        notes: extra?.notes,
      }).catch((err) => console.error('API status update failed:', err));
    }

    return true;
  }

  /**
   * Reschedules appointment with SQLite persistence
   */
  public static rescheduleAppointment(
    id: string,
    newDate: string,
    newStartTime: string,
    newEndTime: string
  ): { success: boolean; error?: string } {
    const index = memoryAppointments.findIndex((a) => a.id === id);
    if (index === -1) return { success: false, error: 'نوبت موردنظر یافت نشد.' };

    const apt = memoryAppointments[index];

    if (isDateInPast(newDate, newStartTime)) {
      return { success: false, error: 'انتقال نوبت به زمان‌های گذشته مجاز نیست.' };
    }

    const conflict = memoryAppointments.find(
      (a) =>
        a.id !== id &&
        a.doctorId === apt.doctorId &&
        a.date === newDate &&
        a.status !== 'cancelled' &&
        isTimeIntervalOverlap(a.startTime, a.endTime, newStartTime, newEndTime)
    );

    if (conflict) {
      return {
        success: false,
        error: `زمان انتخابی با نوبت بیمار (${conflict.patientName}) تداخل دارد.`,
      };
    }

    apt.rescheduledFrom = {
      date: apt.date,
      startTime: apt.startTime,
      endTime: apt.endTime,
    };
    apt.date = newDate;
    apt.appointmentDate = newDate;
    apt.dateFormatted = formatPersianDate(newDate, 'full');
    apt.startTime = newStartTime;
    apt.endTime = newEndTime;
    apt.updatedAt = new Date().toISOString();

    memoryAppointments[index] = apt;
    emitChange();

    // Call SQLite API
    if (typeof window !== 'undefined') {
      api.patch(`/appointments/${id}`, {
        action: 'reschedule',
        newDate,
        newStartTime,
        newEndTime,
      }).catch((err) => console.error('API reschedule failed:', err));
    }

    return { success: true };
  }

  // ==========================================
  // 2. WEEKLY WORK SCHEDULE MANAGEMENT
  // ==========================================

  public static getWeeklySchedule(doctorId: string = 'doc-001'): WeeklyDaySchedule[] {
    return memoryWeeklySchedule.length > 0 ? memoryWeeklySchedule : DEFAULT_WEEKLY_SCHEDULE;
  }

  public static saveWeeklySchedule(
    doctorId: string = 'doc-001',
    schedule: WeeklyDaySchedule[]
  ): void {
    memoryWeeklySchedule = schedule;
    emitChange();

    if (typeof window !== 'undefined') {
      api.put(`/doctors/${doctorId}/schedule`, schedule).catch((err) =>
        console.error('API save schedule failed:', err)
      );
    }
  }

  // ==========================================
  // 3. VISIT TYPE CONFIGURATIONS
  // ==========================================

  public static getVisitTypes(doctorId: string = 'doc-001'): VisitTypeConfig[] {
    return memoryVisitTypes.length > 0 ? memoryVisitTypes : DEFAULT_VISIT_TYPES;
  }

  public static saveVisitTypes(doctorId: string = 'doc-001', configs: VisitTypeConfig[]): void {
    memoryVisitTypes = configs;
    emitChange();

    if (typeof window !== 'undefined') {
      api.put(`/doctors/${doctorId}/visit-types`, configs).catch((err) =>
        console.error('API save visit types failed:', err)
      );
    }
  }

  // ==========================================
  // 4. HOLIDAYS & BLOCKED PERIODS MANAGEMENT
  // ==========================================

  public static getBlockedPeriods(doctorId: string = 'doc-001'): BlockedPeriod[] {
    return memoryBlockedPeriods.filter((b) => !b.doctorId || b.doctorId === doctorId);
  }

  public static checkBookingsInBlockedRange(
    doctorId: string,
    startDate: string,
    endDate: string,
    startTime?: string,
    endTime?: string,
    isAllDay: boolean = true
  ): Appointment[] {
    const all = this.getAppointments(doctorId, { timeframe: 'all' });

    return all.filter((apt) => {
      if (apt.status === 'cancelled') return false;
      if (apt.date < startDate || apt.date > endDate) return false;

      if (!isAllDay && startTime && endTime) {
        return isTimeIntervalOverlap(apt.startTime, apt.endTime, startTime, endTime);
      }
      return true;
    });
  }

  public static addBlockedPeriod(
    data: Omit<BlockedPeriod, 'id' | 'createdAt'>
  ): { success: boolean; period?: BlockedPeriod; affectedAppointments: Appointment[] } {
    const affectedAppointments = this.checkBookingsInBlockedRange(
      data.doctorId,
      data.startDate,
      data.endDate,
      data.startTime,
      data.endTime,
      data.isAllDay
    );

    const newPeriod: BlockedPeriod = {
      ...data,
      id: `block-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    memoryBlockedPeriods.push(newPeriod);
    emitChange();

    if (typeof window !== 'undefined') {
      api.post(`/doctors/${data.doctorId}/blocked-periods`, data).catch((err) =>
        console.error('API add blocked period failed:', err)
      );
    }

    return { success: true, period: newPeriod, affectedAppointments };
  }

  public static removeBlockedPeriod(id: string): boolean {
    const filtered = memoryBlockedPeriods.filter((p) => p.id !== id);
    if (filtered.length === memoryBlockedPeriods.length) return false;

    memoryBlockedPeriods = filtered;
    emitChange();

    if (typeof window !== 'undefined') {
      api.delete(`/blocked-periods/${id}`).catch((err) =>
        console.error('API remove blocked period failed:', err)
      );
    }

    return true;
  }

  public static isTimeBlocked(
    doctorId: string,
    date: string,
    startTime: string,
    endTime: string
  ): boolean {
    const blockedPeriods = this.getBlockedPeriods(doctorId);
    return blockedPeriods.some((p) => {
      if (date < p.startDate || date > p.endDate) return false;
      if (p.isAllDay) return true;
      if (p.startTime && p.endTime) {
        return isTimeIntervalOverlap(startTime, endTime, p.startTime, p.endTime);
      }
      return false;
    });
  }

  // ==========================================
  // 5. AVAILABLE SLOTS ENGINE
  // ==========================================

  public static getAvailableSlots(
    doctorId: string = 'doc-001',
    date?: string
  ): AvailableSlot[] {
    return memoryAvailableSlots.filter((s) => {
      if (s.doctorId && doctorId && doctorId !== 'all') {
        const cleanSlot = s.doctorId.replace(/[^0-9]/g, '');
        const cleanDoc = doctorId.replace(/[^0-9]/g, '');
        if (cleanSlot !== cleanDoc) return false;
      }
      if (date && s.date !== date) return false;
      return true;
    }).sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });
  }

  public static generateSlotsFromSchedule(
    doctorId: string = 'doc-001',
    startDateStr: string = toISODateString(new Date()),
    weeksCount: number = 4
  ): { count: number; totalSlots: number; slots: AvailableSlot[] } {
    const weeklySchedule = this.getWeeklySchedule(doctorId);
    const visitTypes = this.getVisitTypes(doctorId);
    const generated: AvailableSlot[] = [];
    const totalDays = weeksCount * 7;
    const baseDate = parseISODate(startDateStr);

    for (let dayOffset = 0; dayOffset < totalDays; dayOffset++) {
      const currentDate = addDays(baseDate, dayOffset);
      const currentDateStr = toISODateString(currentDate);
      const weekdayIndex = getPersianWeekdayIndex(currentDate);
      const daySchedule = weeklySchedule.find((d) => d.dayIndex === weekdayIndex);

      if (!daySchedule || !daySchedule.enabled || !daySchedule.slots || daySchedule.slots.length === 0) {
        continue;
      }

      for (const slotDef of daySchedule.slots) {
        const slotStartMinutes = timeToMinutes(slotDef.startTime);
        const slotEndMinutes = timeToMinutes(slotDef.endTime);
        const breakMins = slotDef.breakMinutes || 0;

        const primaryTypeKey = slotDef.allowedTypes[0] || 'video';
        const typeConfig = visitTypes.find((v) => v.id === primaryTypeKey) || visitTypes[0];
        const stepMinutes = (typeConfig?.durationMinutes || 30) + breakMins;

        let currentCursor = slotStartMinutes;
        while (currentCursor + (typeConfig?.durationMinutes || 30) <= slotEndMinutes) {
          const slotStart = minutesToTime(currentCursor);
          const slotEnd = minutesToTime(currentCursor + (typeConfig?.durationMinutes || 30));

          const slotId = `slot-${doctorId}-${currentDateStr}-${slotStart.replace(':', '')}`;
          const existingSlot = memoryAvailableSlots.find((s) => s.id === slotId);

          if (!existingSlot) {
            const newSlot: AvailableSlot = {
              id: slotId,
              doctorId,
              date: currentDateStr,
              dateFormatted: formatPersianDate(currentDateStr, 'full'),
              startTime: slotStart,
              endTime: slotEnd,
              type: typeConfig.id,
              typeTitle: typeConfig.title,
              durationMinutes: typeConfig.durationMinutes,
              isManual: false,
              isBooked: false,
            };
            generated.push(newSlot);
            memoryAvailableSlots.push(newSlot);
          }

          currentCursor += stepMinutes;
        }
      }
    }

    emitChange();

    // Also trigger SQLite batch generation in background
    if (typeof window !== 'undefined') {
      api.post(`/doctors/${doctorId}/available-slots`, {
        action: 'batch_generate',
        startDate: startDateStr,
        weeksCount,
      }).catch((err) => console.error('API batch generate slots failed:', err));
    }

    return {
      count: generated.length,
      totalSlots: memoryAvailableSlots.length,
      slots: generated,
    };
  }

  public static addManualSlot(data: {
    doctorId: string;
    date: string;
    startTime: string;
    endTime: string;
    type: VisitType;
  }): { success: boolean; slot?: AvailableSlot; error?: string } {
    if (isDateInPast(data.date, data.startTime)) {
      return { success: false, error: 'امکان تعریف زمان در گذشته وجود ندارد.' };
    }

    if (timeToMinutes(data.startTime) >= timeToMinutes(data.endTime)) {
      return { success: false, error: 'ساعت شروع باید قبل از ساعت پایان باشد.' };
    }

    const slotId = `slot-manual-${data.doctorId}-${data.date}-${data.startTime.replace(':', '')}-${Date.now()}`;
    const newSlot: AvailableSlot = {
      id: slotId,
      doctorId: data.doctorId,
      date: data.date,
      dateFormatted: formatPersianDate(data.date, 'full'),
      startTime: data.startTime,
      endTime: data.endTime,
      type: data.type,
      typeTitle: data.type === 'video' ? 'مشاوره تصویری' : 'مشاوره تلفنی',
      durationMinutes: timeToMinutes(data.endTime) - timeToMinutes(data.startTime),
      isManual: true,
      isBooked: false,
    };

    memoryAvailableSlots.push(newSlot);
    emitChange();

    if (typeof window !== 'undefined') {
      api.post(`/doctors/${data.doctorId}/available-slots`, data).catch((err) =>
        console.error('API add manual slot failed:', err)
      );
    }

    return { success: true, slot: newSlot };
  }

  public static removeSlot(slotId: string): { success: boolean; error?: string } {
    const target = memoryAvailableSlots.find((s) => s.id === slotId);
    if (!target) return { success: false, error: 'زمان آزاد یافت نشد.' };

    if (target.isBooked) {
      return {
        success: false,
        error: 'این زمان توسط بیمار رزرو شده است و امکان حذف مستقیم آن وجود ندارد.',
      };
    }

    memoryAvailableSlots = memoryAvailableSlots.filter((s) => s.id !== slotId);
    emitChange();

    if (typeof window !== 'undefined') {
      api.delete(`/available-slots/${slotId}`).catch((err) =>
        console.error('API remove slot failed:', err)
      );
    }

    return { success: true };
  }
}
