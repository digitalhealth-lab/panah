/**
 * Realistic Demo Data Seeder for panah SQLite Database
 * Safe to execute repeatedly without duplicating data.
 */

import { DatabaseSync } from "node:sqlite";
import { getDatabase } from "./database.ts";
import { initializeDatabase } from "./schema.ts";
import { ALL_DOCTORS } from "../../src/data/doctorsData.js";
import { MOCK_PATIENT, MOCK_APPOINTMENTS } from "../../src/data/mockData.ts";
import {
  toISODateString,
  formatPersianDate,
  addDays,
  minutesToTime,
  timeToMinutes,
  getPersianWeekdayIndex,
} from "../../src/utils/jalaliDate.ts";
import {
  DEFAULT_WEEKLY_SCHEDULE,
  DEFAULT_VISIT_TYPES,
} from "../../src/services/appointmentService.ts";

export function seedDatabase(db?: DatabaseSync, force: boolean = false): void {
  const database = db || getDatabase();
  initializeDatabase(database);

  // Check if already seeded
  const doctorCountRow = database
    .prepare("SELECT COUNT(*) as count FROM doctors")
    .get() as { count: number };
  if (!force && doctorCountRow && doctorCountRow.count > 0) {
    return;
  }

  const todayStr = toISODateString(new Date());
  const yesterdayStr = toISODateString(addDays(new Date(), -1));
  const tomorrowStr = toISODateString(addDays(new Date(), 1));
  const in3DaysStr = toISODateString(addDays(new Date(), 3));
  const in5DaysStr = toISODateString(addDays(new Date(), 5));
  const in7DaysStr = toISODateString(addDays(new Date(), 7));
  const past3DaysStr = toISODateString(addDays(new Date(), -3));

  // 1. SEED DOCTORS
  const insertDoctor = database.prepare(`
    INSERT INTO doctors (id, name, specialty, hospital, avatar, medicalCouncilCode, rating, profileJson)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name,
      specialty=excluded.specialty,
      hospital=excluded.hospital,
      avatar=excluded.avatar,
      medicalCouncilCode=excluded.medicalCouncilCode,
      rating=excluded.rating,
      profileJson=excluded.profileJson
  `);

  // Primary doctor (both 'doc-001' and 'doc-1' to support any ID convention)
  const primaryDocDef = ALL_DOCTORS.find((d) => d.id === "doc-1") || {};
  insertDoctor.run(
    "doc-001",
    "دکتر مریم رضایی",
    "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
    "بیمارستان تخصصی قلب شهید رجایی",
    "/panah/doctors/woman1.png",
    "ن-۸۴۹۱۲",
    4.9,
    JSON.stringify({ ...primaryDocDef, id: "doc-001", phone: "09122222222", city: "تهران", avatar: "/panah/doctors/woman1.png" }),
  );

  insertDoctor.run(
    "doc-1",
    "دکتر مریم رضایی",
    "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
    "بیمارستان تخصصی قلب شهید رجایی",
    "/panah/doctors/woman1.png",
    "ن-۸۴۹۱۲",
    4.9,
    JSON.stringify({ ...primaryDocDef, id: "doc-1", phone: "09122222222", city: "تهران", avatar: "/panah/doctors/woman1.png" }),
  );

  // Additional doctors from ALL_DOCTORS
  if (Array.isArray(ALL_DOCTORS)) {
    for (const doc of ALL_DOCTORS) {
      if (doc.id !== "doc-1" && doc.id !== "doc-001") {
        insertDoctor.run(
          doc.id,
          doc.name,
          doc.title || doc.specialty,
          doc.hospital || "مرکز سلامت پناه",
          doc.avatar || "",
          doc.councilCode || "ن-۹۹۰۰۰",
          doc.rating || 4.8,
          JSON.stringify(doc),
        );
      }
    }
  }

  // 2. SEED PATIENTS
  const insertPatient = database.prepare(`
    INSERT OR REPLACE INTO patients (id, name, phone, age, nationalCode, profileJson)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const patientsList = [
    {
      id: "pt-001",
      name: "حاج احمد رضایی",
      phone: "09123456789",
      age: 74,
      nationalCode: "۰۰۴-۵۶۷۸۹۱-۲",
      profile: {
        ...MOCK_PATIENT,
        gender: "مرد",
        weight: 78,
        bloodType: "O+",
        nationalCode: "۰۰۴-۵۶۷۸۹۱-۲",
        insurance: "بیمه سلامت ایرانیان • صندوق همگانی (فعال)",
        allergies: ["پنی‌سیلین و مشتقات بتا-لاکتام", "سولفونامیدها"],
        chronicConditions: ["فشار خون مزمن", "دیابت نوع ۲", "آرتروز زانو"],
      },
    },
    {
      id: "pt-002",
      name: "زهرا سادات حسینی",
      phone: "09121111112",
      age: 68,
      nationalCode: "۰۴۵-۱۲۳۴۵۶-۱",
      profile: {
        gender: "زن",
        weight: 65,
        bloodType: "A+",
        nationalCode: "۰۴۵-۱۲۳۴۵۶-۱",
        insurance: "تامین اجتماعی • بازنشسته (فعال)",
        allergies: ["آسپرین (احتمال خونریزی گوارشی)"],
        chronicConditions: ["چربی خون بالا", "پوکی استخوان"],
        bloodPressure: "۱۳/۸",
        condition: "سرگیجه صبحگاهی",
      },
    },
    {
      id: "pt-003",
      name: "غلامحسین کمالی",
      phone: "09121111113",
      age: 81,
      nationalCode: "۰۰۳-۹۸۷۶۵۴-۳",
      profile: {
        gender: "مرد",
        weight: 82,
        bloodType: "B+",
        nationalCode: "۰۰۳-۹۸۷۶۵۴-۳",
        insurance: "بیمه خدمات درمانی نیروهای مسلح (فعال)",
        allergies: ["کوتریموکسازول (سولفونامید)"],
        chronicConditions: ["نارسایی احتقانی قلب", "فشار خون"],
        bloodPressure: "۱۴/۹",
        condition: "پایش عملکرد قلب",
      },
    },
    {
      id: "pt-004",
      name: "علی محمدی",
      phone: "09120000001",
      age: 65,
      nationalCode: "۰۰۵-۳۳۴۴۵۵-۱",
      profile: {
        gender: "مرد",
        weight: 70,
        bloodType: "AB+",
        nationalCode: "۰۰۵-۳۳۴۴۵۵-۱",
        insurance: "بیمه سلامت ایرانیان (فعال)",
        allergies: [],
        chronicConditions: ["کنترل قند ناشتا"],
      },
    },
    {
      id: "pt-005",
      name: "مهین‌تاج صبوری",
      phone: "09120000002",
      age: 74,
      nationalCode: "۰۴۵-۸۸۹۹۰۰-۲",
      profile: {
        gender: "زن",
        weight: 62,
        bloodType: "O-",
        nationalCode: "۰۴۵-۸۸۹۹۰۰-۲",
        insurance: "بیمه تامین اجتماعی (فعال)",
        allergies: ["پنی‌سیلین"],
        chronicConditions: ["نارسایی قلبی و پایش دوز لوزارتان"],
      },
    },
    {
      id: "pt-006",
      name: "سارا کاظمی",
      phone: "09120000003",
      age: 71,
      nationalCode: "۰۰۲-۷۷۶۶۵۵-۴",
      profile: {
        gender: "زن",
        weight: 58,
        bloodType: "A-",
        nationalCode: "۰۰۲-۷۷۶۶۵۵-۴",
        insurance: "بیمه سلامت (فعال)",
        allergies: [],
        chronicConditions: ["چکاپ سلامت عمومی"],
      },
    },
  ];

  for (const pt of patientsList) {
    insertPatient.run(
      pt.id,
      pt.name,
      pt.phone,
      pt.age,
      pt.nationalCode,
      JSON.stringify(pt.profile),
    );
  }

  // 3. SEED APPOINTMENTS
  const insertAppointment = database.prepare(`
    INSERT OR REPLACE INTO appointments (
      id, doctorId, patientId, patientName, patientPhone, patientAge,
      doctorName, doctorSpecialty, appointmentDate, dateFormatted,
      startTime, endTime, visitType, typeTitle, status, price,
      reason, meetingLink, cancellationReason, cancelledAt, rescheduledFrom, notes
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?
    )
  `);

  const initialAppointments = [
    {
      id: "apt-001",
      doctorId: "doc-001",
      patientId: "pt-001",
      patientName: "حاج احمد رضایی",
      patientPhone: "09123456789",
      patientAge: 74,
      doctorName: "دکتر مریم رضایی",
      doctorSpecialty: "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
      appointmentDate: todayStr,
      dateFormatted: formatPersianDate(todayStr, "full"),
      startTime: "17:00",
      endTime: "17:30",
      visitType: "video",
      typeTitle: "مشاوره تصویری مستقیم",
      status: "in_progress",
      price: 350000,
      reason: "پایش فشار خون و بررسی تداخل داروی لوزارتان",
      meetingLink: "https://meet.jit.si/Panah-Doctor-doc-001",
      cancellationReason: null,
      cancelledAt: null,
      rescheduledFrom: null,
      notes: "بیمار در اتاق انتظار حاضر است.",
    },
    {
      id: "apt-002",
      doctorId: "doc-001",
      patientId: "pt-002",
      patientName: "زهرا سادات حسینی",
      patientPhone: "09121111112",
      patientAge: 68,
      doctorName: "دکتر مریم رضایی",
      doctorSpecialty: "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
      appointmentDate: todayStr,
      dateFormatted: formatPersianDate(todayStr, "full"),
      startTime: "18:15",
      endTime: "18:45",
      visitType: "phone",
      typeTitle: "مشاوره تلفنی فوری",
      status: "confirmed",
      price: 280000,
      reason: "بررسی آزمایش خون جدید و کنترل سرگیجه صبحگاهی",
      meetingLink: "https://meet.jit.si/Panah-Doctor-doc-001",
      cancellationReason: null,
      cancelledAt: null,
      rescheduledFrom: null,
      notes: null,
    },
    {
      id: "apt-003",
      doctorId: "doc-001",
      patientId: "pt-003",
      patientName: "غلامحسین کمالی",
      patientPhone: "09121111113",
      patientAge: 81,
      doctorName: "دکتر مریم رضایی",
      doctorSpecialty: "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
      appointmentDate: yesterdayStr,
      dateFormatted: formatPersianDate(yesterdayStr, "full"),
      startTime: "19:30",
      endTime: "20:00",
      visitType: "video",
      typeTitle: "مشاوره تصویری تکمیلی",
      status: "completed",
      price: 350000,
      reason: "پایش عملکرد قلب پس از تغییر دوز متفورمین",
      meetingLink: "https://meet.jit.si/Panah-Doctor-doc-001",
      cancellationReason: null,
      cancelledAt: null,
      rescheduledFrom: null,
      notes: "مشاوره با رضایت کامل بیمار به پایان رسید.",
    },
    {
      id: "apt-004",
      doctorId: "doc-001",
      patientId: "pt-004",
      patientName: "علی محمدی",
      patientPhone: "09120000001",
      patientAge: 65,
      doctorName: "دکتر مریم رضایی",
      doctorSpecialty: "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
      appointmentDate: tomorrowStr,
      dateFormatted: formatPersianDate(tomorrowStr, "full"),
      startTime: "10:00",
      endTime: "10:30",
      visitType: "video",
      typeTitle: "مشاوره تصویری مستقیم",
      status: "confirmed",
      price: 350000,
      reason: "کنترل قند ناشتا و اصلاح داروهای روزمره",
      meetingLink: "https://meet.jit.si/Panah-Doctor-doc-001",
      cancellationReason: null,
      cancelledAt: null,
      rescheduledFrom: null,
      notes: null,
    },
    {
      id: "apt-005",
      doctorId: "doc-001",
      patientId: "pt-005",
      patientName: "مهین‌تاج صبوری",
      patientPhone: "09120000002",
      patientAge: 74,
      doctorName: "دکتر مریم رضایی",
      doctorSpecialty: "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
      appointmentDate: in3DaysStr,
      dateFormatted: formatPersianDate(in3DaysStr, "full"),
      startTime: "11:30",
      endTime: "12:15",
      visitType: "in_person",
      typeTitle: "مشاوره حضوری در مطب",
      status: "confirmed",
      price: 450000,
      reason: "معاینه دقیق فیزیکی صدای قلب و بررسی پای ورم‌کرده",
      meetingLink: "https://meet.jit.si/Panah-Doctor-doc-001",
      cancellationReason: null,
      cancelledAt: null,
      rescheduledFrom: null,
      notes: null,
    },
    {
      id: "apt-006",
      doctorId: "doc-001",
      patientId: "pt-006",
      patientName: "سارا کاظمی",
      patientPhone: "09120000003",
      patientAge: 71,
      doctorName: "دکتر مریم رضایی",
      doctorSpecialty: "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
      appointmentDate: in5DaysStr,
      dateFormatted: formatPersianDate(in5DaysStr, "full"),
      startTime: "16:30",
      endTime: "17:00",
      visitType: "phone",
      typeTitle: "مشاوره تلفنی فوری",
      status: "pending_confirmation",
      price: 280000,
      reason: "تفسیر آزمایش اکوکاردیوگرافی جدید",
      meetingLink: "https://meet.jit.si/Panah-Doctor-doc-001",
      cancellationReason: null,
      cancelledAt: null,
      rescheduledFrom: null,
      notes: null,
    },
    {
      id: "apt-007",
      doctorId: "doc-001",
      patientId: "pt-001",
      patientName: "حاج احمد رضایی",
      patientPhone: "09123456789",
      patientAge: 74,
      doctorName: "دکتر مریم رضایی",
      doctorSpecialty: "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
      appointmentDate: past3DaysStr,
      dateFormatted: formatPersianDate(past3DaysStr, "full"),
      startTime: "14:00",
      endTime: "14:30",
      visitType: "video",
      typeTitle: "مشاوره تصویری مستقیم",
      status: "cancelled",
      price: 350000,
      reason: "بررسی اورژانسی تپش قلب",
      meetingLink: "https://meet.jit.si/Panah-Doctor-doc-001",
      cancellationReason: "درخواست بیمار به دلیل تداخل با ساعت آزمایشگاه",
      cancelledAt: past3DaysStr,
      rescheduledFrom: null,
      notes: null,
    },
  ];

  for (const apt of initialAppointments) {
    insertAppointment.run(
      apt.id,
      apt.doctorId,
      apt.patientId,
      apt.patientName,
      apt.patientPhone,
      apt.patientAge,
      apt.doctorName,
      apt.doctorSpecialty,
      apt.appointmentDate,
      apt.dateFormatted,
      apt.startTime,
      apt.endTime,
      apt.visitType,
      apt.typeTitle,
      apt.status,
      apt.price,
      apt.reason,
      apt.meetingLink,
      apt.cancellationReason,
      apt.cancelledAt,
      apt.rescheduledFrom,
      apt.notes,
    );
  }

  // 4. SEED WEEKLY SCHEDULES
  const insertSchedule = database.prepare(`
    INSERT OR REPLACE INTO weekly_schedules (id, doctorId, dayOfWeek, dayName, isActive, slotsJson)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const doctorIds = [
    "doc-001",
    "doc-1",
    "doc-2",
    "doc-3",
    "doc-4",
    "doc-5",
    "doc-6",
    "doc-7",
    "doc-8",
    "doc-9",
    "doc-10",
    "doc-11",
    "doc-12",
    "doc-13",
    "doc-14",
    "doc-15",
  ];
  for (const docId of doctorIds) {
    for (const day of DEFAULT_WEEKLY_SCHEDULE) {
      insertSchedule.run(
        `sched-${docId}-${day.dayIndex}`,
        docId,
        day.dayIndex,
        day.dayName,
        day.enabled ? 1 : 0,
        JSON.stringify(day.slots),
      );
    }
  }

  // 5. SEED VISIT TYPE CONFIGS
  const insertVisitType = database.prepare(`
    INSERT OR REPLACE INTO visit_type_configs (id, doctorId, visitType, title, isActive, duration, price, capacity, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const docId of doctorIds) {
    for (const vt of DEFAULT_VISIT_TYPES) {
      insertVisitType.run(
        `vt-${docId}-${vt.id}`,
        docId,
        vt.id,
        vt.title,
        vt.enabled ? 1 : 0,
        vt.durationMinutes,
        vt.price,
        vt.capacity,
        vt.description,
      );
    }
  }

  // 6. SEED AVAILABLE SLOTS (Generate upcoming slots for 3 weeks)
  const insertSlot = database.prepare(`
    INSERT OR REPLACE INTO available_slots (
      id, doctorId, date, startTime, endTime, visitType, typeTitle, capacity, status, appointmentId, isManual
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const docId of doctorIds) {
    for (let dayOffset = 0; dayOffset < 21; dayOffset++) {
      const d = addDays(new Date(), dayOffset);
      const isoStr = toISODateString(d);
      const weekdayIdx = getPersianWeekdayIndex(d);
      const sched = DEFAULT_WEEKLY_SCHEDULE.find(
        (s) => s.dayIndex === weekdayIdx,
      );

      if (!sched || !sched.enabled) continue;

      for (const slotDef of sched.slots) {
        let cursor = timeToMinutes(slotDef.startTime);
        const endM = timeToMinutes(slotDef.endTime);
        const breakM = slotDef.breakMinutes || 0;
        const dur = 30;

        while (cursor + dur <= endM) {
          const sTime = minutesToTime(cursor);
          const eTime = minutesToTime(cursor + dur);
          const slotId = `slot-${docId}-${isoStr}-${sTime.replace(":", "")}`;

          // Check if an appointment is booked on this slot
          const matchedApt = initialAppointments.find(
            (a) =>
              (a.doctorId === docId || (docId === "doc-1" && a.doctorId === "doc-001")) &&
              a.appointmentDate === isoStr &&
              a.startTime === sTime &&
              a.status !== "cancelled",
          );

          insertSlot.run(
            slotId,
            docId,
            isoStr,
            sTime,
            eTime,
            slotDef.allowedTypes[0] || "video",
            "مشاوره تصویری",
            1,
            matchedApt ? "booked" : "available",
            matchedApt ? matchedApt.id : null,
            0,
          );

          cursor += dur + breakM;
        }
      }
    }
  }

  // 7. SEED SAMPLE BLOCKED PERIOD
  const insertBlocked = database.prepare(`
    INSERT OR REPLACE INTO blocked_periods (
      id, doctorId, title, type, startDate, endDate, startTime, endTime, isAllDay, reason
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertBlocked.run(
    "block-sample-1",
    "doc-001",
    "جلسه بازآموزی نظام پزشکی و کنگره قلب",
    "blocked_slot",
    in7DaysStr,
    in7DaysStr,
    "14:00",
    "18:00",
    0,
    "عدم حضور در مطب جهت شرکت در سمینار علمی",
  );

  // 8. SEED INITIAL APPOINTMENT HISTORY
  const insertHistory = database.prepare(`
    INSERT OR REPLACE INTO appointment_history (
      id, appointmentId, previousStatus, newStatus, previousDate, newDate, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertHistory.run(
    "hist-001",
    "apt-001",
    "confirmed",
    "in_progress",
    todayStr,
    todayStr,
    "پزشک جلسه مشاوره تصویری را در ساعت مقرر آغاز کرد.",
  );

  insertHistory.run(
    "hist-002",
    "apt-007",
    "confirmed",
    "cancelled",
    past3DaysStr,
    past3DaysStr,
    "نوبت با درخواست بیمار به دلیل آزمایش لغو گردید.",
  );

  // 9. SEED DEMO PRESCRIPTIONS
  const insertPrescription = database.prepare(`
    INSERT INTO prescriptions (
      id, trackingCode, doctorId, patientId, appointmentId, patientName, patientNationalId, diagnosis, itemsJson, notes, status, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    ON CONFLICT(id) DO UPDATE SET
      trackingCode=excluded.trackingCode,
      doctorId=excluded.doctorId,
      patientId=excluded.patientId,
      appointmentId=excluded.appointmentId,
      patientName=excluded.patientName,
      patientNationalId=excluded.patientNationalId,
      diagnosis=excluded.diagnosis,
      itemsJson=excluded.itemsJson,
      notes=excluded.notes,
      status=excluded.status
  `);

  insertPrescription.run(
    "rx-test-001",
    "EP-810536",
    "doc-001",
    "pt-001",
    "apt-001",
    "حاج احمد رضایی",
    "۰۰۴-۵۶۷۸۹۱-۲",
    "مشاوره تخصصی و پایش دارویی سالمند",
    JSON.stringify([
      {
        id: "item-1",
        drugId: "drug-06",
        nameFa: "آملودیپین",
        nameEn: "Amlodipine",
        dosage: "۵ میلی‌گرم",
        form: "قرص",
        frequency: "یک روز در میان",
        timing: "موقع خواب",
        quantity: 30,
        note: "عصرها در ساعت مشخص جهت پایش فشار خون.",
      },
    ]),
    "پایش فشار خون هر دو هفته یکبار در خانه",
    "submitted"
  );

  console.log(
    "✓ SQLite database successfully seeded with realistic demonstration data.",
  );
}
