/**
 * Unified REST API Controller for panah SQLite Database
 */

import { getDatabase } from "../db/database.ts";
import {
  toISODateString,
  formatPersianDate,
  isDateInPast,
  isTimeIntervalOverlap,
  timeToMinutes,
  minutesToTime,
  parseISODate,
  addDays,
  getPersianWeekdayIndex,
} from "../../src/utils/jalaliDate.ts";
import { IRAN_PHARMACOPOEIA } from "../../src/data/pharmacopoeia.ts";
import { TaminGatewayService } from "../services/taminGatewayService.ts";

export class AppointmentController {
  // Helper to normalize doctor IDs (e.g. doc-1 vs doc-001)
  private static matchDoctorId(reqId: string): string[] {
    if (!reqId || reqId === "all") return [];
    const clean = reqId.replace(/[^0-9]/g, "");
    return [reqId, `doc-${clean}`, `doc-${clean.padStart(3, "0")}`];
  }

  // ==========================================
  // APPOINTMENTS
  // ==========================================

  public static listAppointments(query: any): any[] {
    const db = getDatabase();
    let sql = "SELECT * FROM appointments WHERE 1=1";
    const params: any[] = [];

    // Filter by doctor
    if (query.doctorId && query.doctorId !== "all") {
      const matchIds = this.matchDoctorId(query.doctorId);
      sql += ` AND doctorId IN (${matchIds.map(() => "?").join(",")})`;
      params.push(...matchIds);
    }

    // Filter by patient
    if (query.patientId && query.patientId !== "all") {
      sql += " AND patientId = ?";
      params.push(query.patientId);
    }

    // Filter by date
    if (query.date) {
      sql += " AND appointmentDate = ?";
      params.push(query.date);
    }

    // Filter by type
    if (query.type && query.type !== "all") {
      sql += " AND visitType = ?";
      params.push(query.type);
    }

    // Filter by status
    if (query.status && query.status !== "all") {
      sql += " AND status = ?";
      params.push(query.status);
    }

    // Filter by timeframe
    const todayStr = toISODateString(new Date());
    if (query.timeframe) {
      if (query.timeframe === "today") {
        sql += " AND appointmentDate = ? AND status != 'cancelled'";
        params.push(todayStr);
      } else if (query.timeframe === "upcoming") {
        sql += " AND appointmentDate >= ? AND status != 'cancelled'";
        params.push(todayStr);
      } else if (query.timeframe === "past") {
        sql +=
          " AND (appointmentDate < ? OR status IN ('completed', 'no_show')) AND status != 'cancelled'";
        params.push(todayStr);
      } else if (query.timeframe === "cancelled") {
        sql += " AND status = 'cancelled'";
      }
    }

    // Filter by search query
    if (query.searchQuery && String(query.searchQuery).trim()) {
      const term = `%${String(query.searchQuery).trim()}%`;
      sql +=
        " AND (patientName LIKE ? OR patientPhone LIKE ? OR reason LIKE ? OR doctorName LIKE ?)";
      params.push(term, term, term, term);
    }

    sql += " ORDER BY appointmentDate ASC, startTime ASC";
    const rows = db.prepare(sql).all(...params) as any[];

    // Map rows to match unified format
    return rows.map((r) => ({
      ...r,
      date: r.appointmentDate,
      type: r.visitType,
      meetLink: r.meetingLink,
      cancelReason: r.cancellationReason,
      rescheduledFrom: r.rescheduledFrom
        ? JSON.parse(r.rescheduledFrom)
        : undefined,
    }));
  }

  public static getAppointment(id: string): any | null {
    const db = getDatabase();
    const row = db
      .prepare("SELECT * FROM appointments WHERE id = ?")
      .get(id) as any;
    if (!row) return null;

    const history = db
      .prepare(
        "SELECT * FROM appointment_history WHERE appointmentId = ? ORDER BY createdAt DESC",
      )
      .all(id);

    return {
      ...row,
      date: row.appointmentDate,
      type: row.visitType,
      meetLink: row.meetingLink,
      cancelReason: row.cancellationReason,
      rescheduledFrom: row.rescheduledFrom
        ? JSON.parse(row.rescheduledFrom)
        : undefined,
      history,
    };
  }

  public static createAppointment(data: any): {
    success: boolean;
    appointment?: any;
    error?: string;
  } {
    const db = getDatabase();
    const doctorId = data.doctorId || "doc-001";
    const patientId = data.patientId || "pt-001";
    const dateStr =
      data.appointmentDate || data.date || toISODateString(new Date());
    const startTime = data.startTime || "10:00";
    const endTime = data.endTime || "10:30";
    const visitType = data.visitType || data.type || "video";
    const patientName = data.patientName || "بیمار محترم";
    const patientPhone = data.patientPhone || "09120000000";
    const patientAge = Number(data.patientAge) || 70;
    const price = Number(data.price) || 350000;
    const reason = data.reason || "مشاوره و پایش دوره‌ای سالمند";
    const status = data.status || "confirmed";
    const meetingLink =
      data.meetingLink ||
      data.meetLink ||
      `https://meet.jit.si/Panah-Doctor-${doctorId}`;

    // 1. Validate past time
    if (isDateInPast(dateStr, startTime)) {
      return {
        success: false,
        error: "امکان رزرو نوبت در زمان‌های گذشته وجود ندارد.",
      };
    }

    // 2. Validate conflict with existing non-cancelled appointments
    const doctorMatchIds = this.matchDoctorId(doctorId);
    const existing = db
      .prepare(
        `SELECT id, patientName, startTime, endTime FROM appointments 
         WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")}) 
         AND appointmentDate = ? 
         AND status != 'cancelled'`,
      )
      .all(...doctorMatchIds, dateStr) as any[];

    for (const apt of existing) {
      if (
        isTimeIntervalOverlap(apt.startTime, apt.endTime, startTime, endTime)
      ) {
        return {
          success: false,
          error: `این زمان با نوبت قبلی (${apt.patientName} ساعت ${apt.startTime}) تداخل دارد.`,
        };
      }
    }

    // 3. Validate blocked period
    const blockedRows = db
      .prepare(
        `SELECT * FROM blocked_periods 
         WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")}) 
         AND startDate <= ? AND endDate >= ?`,
      )
      .all(...doctorMatchIds, dateStr, dateStr) as any[];

    for (const b of blockedRows) {
      if (b.isAllDay) {
        return {
          success: false,
          error: "این روز در ایام تعطیلات یا مرخصی پزشک قرار دارد.",
        };
      }
      if (
        b.startTime &&
        b.endTime &&
        isTimeIntervalOverlap(b.startTime, b.endTime, startTime, endTime)
      ) {
        return { success: false, error: "این ساعت توسط پزشک مسدود شده است." };
      }
    }

    // Resolve doctor name
    const doctorRow = db
      .prepare("SELECT name, specialty FROM doctors WHERE id = ?")
      .get(doctorId) as any;
    const doctorName = doctorRow?.name || "دکتر مریم رضایی";
    const doctorSpecialty =
      doctorRow?.specialty || "فوق‌تخصص بیماری‌های قلب و عروق سالمندان";

    // Ensure patient exists in patients table
    const existingPatient = db
      .prepare("SELECT id FROM patients WHERE id = ?")
      .get(patientId);
    if (!existingPatient) {
      db.prepare(
        `
        INSERT INTO patients (id, name, phone, age) VALUES (?, ?, ?, ?)
      `,
      ).run(patientId, patientName, patientPhone, patientAge);
    }

    const id =
      data.id || `apt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const dateFormatted = formatPersianDate(dateStr, "full");
    const nowIso = new Date().toISOString();

    // Transactional insert and slot update
    db.exec("BEGIN TRANSACTION;");
    try {
      db.prepare(
        `
        INSERT INTO appointments (
          id, doctorId, patientId, patientName, patientPhone, patientAge,
          doctorName, doctorSpecialty, appointmentDate, dateFormatted,
          startTime, endTime, visitType, typeTitle, status, price,
          reason, meetingLink, createdAt, updatedAt
        ) VALUES (
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?
        )
      `,
      ).run(
        id,
        doctorId,
        patientId,
        patientName,
        patientPhone,
        patientAge,
        doctorName,
        doctorSpecialty,
        dateStr,
        dateFormatted,
        startTime,
        endTime,
        visitType,
        data.typeTitle ||
          (visitType === "video" ? "مشاوره تصویری" : "مشاوره تلفنی"),
        status,
        price,
        reason,
        meetingLink,
        nowIso,
        nowIso,
      );

      // Update matching slot to booked if exists
      db.prepare(
        `
        UPDATE available_slots 
        SET status = 'booked', appointmentId = ? 
        WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")}) 
        AND date = ? AND startTime = ?
      `,
      ).run(id, ...doctorMatchIds, dateStr, startTime);

      // Log to history
      db.prepare(
        `
        INSERT INTO appointment_history (
          id, appointmentId, previousStatus, newStatus, previousDate, newDate, description, createdAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      ).run(
        `hist-${Date.now()}`,
        id,
        null,
        status,
        null,
        dateStr,
        "نوبت جدید در سامانه رزرو گردید.",
        nowIso,
      );

      db.exec("COMMIT;");

      const created = this.getAppointment(id);
      return { success: true, appointment: created };
    } catch (err: any) {
      db.exec("ROLLBACK;");
      return { success: false, error: err.message || "خطا در ثبت نوبت." };
    }
  }

  public static updateAppointment(
    id: string,
    body: any,
  ): { success: boolean; appointment?: any; error?: string } {
    const db = getDatabase();
    const existing = db
      .prepare("SELECT * FROM appointments WHERE id = ?")
      .get(id) as any;
    if (!existing) {
      return { success: false, error: "نوبت موردنظر یافت نشد." };
    }

    const nowIso = new Date().toISOString();

    // 1. Reschedule Action
    if (
      body.action === "reschedule" ||
      body.action === "rescheduled" ||
      (body.newDate && body.newStartTime) ||
      (body.startTime && body.startTime !== existing.startTime) ||
      (body.date && body.date !== existing.appointmentDate)
    ) {
      const newDate = body.newDate || body.date;
      const newStartTime = body.newStartTime || body.startTime;
      const newEndTime = body.newEndTime || body.endTime;

      if (isDateInPast(newDate, newStartTime)) {
        return {
          success: false,
          error: "امکان جابه‌جایی نوبت به زمان‌های گذشته وجود ندارد.",
        };
      }

      const doctorMatchIds = this.matchDoctorId(existing.doctorId);
      const conflict = db
        .prepare(
          `SELECT id, patientName, startTime, endTime FROM appointments 
           WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")}) 
           AND appointmentDate = ? 
           AND id != ? 
           AND status != 'cancelled'`,
        )
        .all(...doctorMatchIds, newDate, id) as any[];

      for (const apt of conflict) {
        if (
          isTimeIntervalOverlap(
            apt.startTime,
            apt.endTime,
            newStartTime,
            newEndTime,
          )
        ) {
          return {
            success: false,
            error: `زمان انتخابی با نوبت (${apt.patientName} ساعت ${apt.startTime}) تداخل دارد.`,
          };
        }
      }

      db.exec("BEGIN TRANSACTION;");
      try {
        // Free old slot
        db.prepare(
          `
          UPDATE available_slots 
          SET status = 'available', appointmentId = NULL 
          WHERE appointmentId = ?
        `,
        ).run(id);

        const rescheduledFrom = JSON.stringify({
          date: existing.appointmentDate,
          startTime: existing.startTime,
          endTime: existing.endTime,
        });

        db.prepare(
          `
          UPDATE appointments 
          SET appointmentDate = ?, dateFormatted = ?, startTime = ?, endTime = ?, 
              rescheduledFrom = ?, updatedAt = ? 
          WHERE id = ?
        `,
        ).run(
          newDate,
          formatPersianDate(newDate, "full"),
          newStartTime,
          newEndTime,
          rescheduledFrom,
          nowIso,
          id,
        );

        // Occupy new slot if exists
        db.prepare(
          `
          UPDATE available_slots 
          SET status = 'booked', appointmentId = ? 
          WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")}) 
          AND date = ? AND startTime = ?
        `,
        ).run(id, ...doctorMatchIds, newDate, newStartTime);

        // History log
        db.prepare(
          `
          INSERT INTO appointment_history (
            id, appointmentId, previousStatus, newStatus, previousDate, newDate, description, createdAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        ).run(
          `hist-${Date.now()}`,
          id,
          existing.status,
          existing.status,
          `${existing.appointmentDate} ${existing.startTime}`,
          `${newDate} ${newStartTime}`,
          "زمان نوبت توسط پزشک تغییر یافت.",
          nowIso,
        );

        db.exec("COMMIT;");
        return { success: true, appointment: this.getAppointment(id) };
      } catch (err: any) {
        db.exec("ROLLBACK;");
        return {
          success: false,
          error: err.message || "خطا در جابه‌جایی نوبت.",
        };
      }
    }

    // 2. Cancellation Action
    if (body.status === "cancelled" || body.action === "cancel") {
      const reason =
        body.cancellationReason || body.cancelReason || "لغو توسط پزشک";

      db.exec("BEGIN TRANSACTION;");
      try {
        // Free slot
        db.prepare(
          `
          UPDATE available_slots 
          SET status = 'available', appointmentId = NULL 
          WHERE appointmentId = ?
        `,
        ).run(id);

        db.prepare(
          `
          UPDATE appointments 
          SET status = 'cancelled', cancellationReason = ?, cancelledAt = ?, updatedAt = ? 
          WHERE id = ?
        `,
        ).run(reason, nowIso, nowIso, id);

        db.prepare(
          `
          INSERT INTO appointment_history (
            id, appointmentId, previousStatus, newStatus, previousDate, newDate, description, createdAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        ).run(
          `hist-${Date.now()}`,
          id,
          existing.status,
          "cancelled",
          existing.appointmentDate,
          existing.appointmentDate,
          `نوبت لغو شد. علت: ${reason}`,
          nowIso,
        );

        db.exec("COMMIT;");
        return { success: true, appointment: this.getAppointment(id) };
      } catch (err: any) {
        db.exec("ROLLBACK;");
        return { success: false, error: err.message || "خطا در لغو نوبت." };
      }
    }

    // 3. Regular Status Transition / Notes Update
    const newStatus = body.status || existing.status;
    const meetingLink =
      body.meetingLink || body.meetLink || existing.meetingLink;
    const notes = body.notes !== undefined ? body.notes : existing.notes;

    db.exec("BEGIN TRANSACTION;");
    try {
      db.prepare(
        `
        UPDATE appointments 
        SET status = ?, meetingLink = ?, notes = ?, updatedAt = ? 
        WHERE id = ?
      `,
      ).run(newStatus, meetingLink, notes, nowIso, id);

      if (newStatus !== existing.status) {
        db.prepare(
          `
          INSERT INTO appointment_history (
            id, appointmentId, previousStatus, newStatus, previousDate, newDate, description, createdAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        ).run(
          `hist-${Date.now()}`,
          id,
          existing.status,
          newStatus,
          existing.appointmentDate,
          existing.appointmentDate,
          `وضعیت نوبت به «${newStatus}» تغییر یافت.`,
          nowIso,
        );
      }

      db.exec("COMMIT;");
      return { success: true, appointment: this.getAppointment(id) };
    } catch (err: any) {
      db.exec("ROLLBACK;");
      return { success: false, error: err.message || "خطا در ویرایش نوبت." };
    }
  }

  // ==========================================
  // DOCTOR SCHEDULES
  // ==========================================

  public static getSchedule(doctorId: string): any[] {
    const db = getDatabase();
    const matchIds = this.matchDoctorId(doctorId);
    const rows = db
      .prepare(
        `SELECT * FROM weekly_schedules 
         WHERE doctorId IN (${matchIds.map(() => "?").join(",")}) 
         ORDER BY dayOfWeek ASC`,
      )
      .all(...matchIds) as any[];

    return rows.map((r) => ({
      dayIndex: r.dayOfWeek,
      dayName: r.dayName,
      enabled: Boolean(r.isActive),
      slots: JSON.parse(r.slotsJson || "[]"),
    }));
  }

  public static saveSchedule(doctorId: string, schedule: any[]): boolean {
    const db = getDatabase();
    const docId = doctorId || "doc-001";
    const nowIso = new Date().toISOString();

    db.exec("BEGIN TRANSACTION;");
    try {
      const insertOrUpdate = db.prepare(`
        INSERT OR REPLACE INTO weekly_schedules (id, doctorId, dayOfWeek, dayName, isActive, slotsJson, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const day of schedule) {
        insertOrUpdate.run(
          `sched-${docId}-${day.dayIndex}`,
          docId,
          day.dayIndex,
          day.dayName,
          day.enabled ? 1 : 0,
          JSON.stringify(day.slots || []),
          nowIso,
        );
      }

      db.exec("COMMIT;");
      return true;
    } catch (err) {
      db.exec("ROLLBACK;");
      console.error("Failed to save weekly schedule:", err);
      return false;
    }
  }

  // ==========================================
  // VISIT TYPE CONFIGS
  // ==========================================

  public static getVisitTypes(doctorId: string): any[] {
    const db = getDatabase();
    const matchIds = this.matchDoctorId(doctorId);
    const rows = db
      .prepare(
        `SELECT * FROM visit_type_configs 
         WHERE doctorId IN (${matchIds.map(() => "?").join(",")})`,
      )
      .all(...matchIds) as any[];

    return rows.map((r) => ({
      id: r.visitType,
      title: r.title,
      enabled: Boolean(r.isActive),
      durationMinutes: r.duration,
      price: r.price,
      capacity: r.capacity,
      description: r.description,
    }));
  }

  public static saveVisitTypes(doctorId: string, configs: any[]): boolean {
    const db = getDatabase();
    const docId = doctorId || "doc-001";
    const nowIso = new Date().toISOString();

    db.exec("BEGIN TRANSACTION;");
    try {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO visit_type_configs (id, doctorId, visitType, title, isActive, duration, price, capacity, description, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const vt of configs) {
        stmt.run(
          `vt-${docId}-${vt.id}`,
          docId,
          vt.id,
          vt.title,
          vt.enabled ? 1 : 0,
          vt.durationMinutes || 30,
          vt.price || 350000,
          vt.capacity || 1,
          vt.description || "",
          nowIso,
        );
      }

      db.exec("COMMIT;");
      return true;
    } catch (err) {
      db.exec("ROLLBACK;");
      return false;
    }
  }

  // ==========================================
  // AVAILABLE SLOTS
  // ==========================================

  public static getAvailableSlots(
    doctorId: string,
    date?: string,
    status?: string,
  ): any[] {
    const db = getDatabase();
    const matchIds = this.matchDoctorId(doctorId);
    let sql = `SELECT * FROM available_slots WHERE doctorId IN (${matchIds.map(() => "?").join(",")})`;
    const params: any[] = [...matchIds];

    if (date) {
      sql += " AND date = ?";
      params.push(date);
    }

    if (status) {
      sql += " AND status = ?";
      params.push(status);
    }

    sql += " ORDER BY date ASC, startTime ASC";
    const rows = db.prepare(sql).all(...params) as any[];

    return rows.map((s) => ({
      ...s,
      dateFormatted: formatPersianDate(s.date, "full"),
      type: s.visitType,
      durationMinutes: timeToMinutes(s.endTime) - timeToMinutes(s.startTime),
      isBooked: s.status === "booked",
      isBlocked: s.status === "blocked",
      isManual: Boolean(s.isManual),
    }));
  }

  public static addManualSlot(data: any): {
    success: boolean;
    slot?: any;
    error?: string;
  } {
    const db = getDatabase();
    const doctorId = data.doctorId || "doc-001";
    const date = data.date;
    const startTime = data.startTime;
    const endTime = data.endTime;
    const visitType = data.type || data.visitType || "video";

    if (isDateInPast(date, startTime)) {
      return { success: false, error: "امکان تعریف زمان در گذشته وجود ندارد." };
    }

    if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
      return {
        success: false,
        error: "ساعت شروع باید قبل از ساعت پایان باشد.",
      };
    }

    // Check overlap with existing slots
    const doctorMatchIds = this.matchDoctorId(doctorId);
    const existing = db
      .prepare(
        `SELECT * FROM available_slots 
         WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")}) 
         AND date = ?`,
      )
      .all(...doctorMatchIds, date) as any[];

    for (const s of existing) {
      if (
        s.status !== "blocked" &&
        isTimeIntervalOverlap(s.startTime, s.endTime, startTime, endTime)
      ) {
        return {
          success: false,
          error: "این زمان با زمان‌های آزاد دیگر در این روز هم‌پوشانی دارد.",
        };
      }
    }

    const slotId = `slot-manual-${doctorId}-${date}-${startTime.replace(":", "")}-${Date.now()}`;
    db.prepare(
      `
      INSERT INTO available_slots (
        id, doctorId, date, startTime, endTime, visitType, typeTitle, capacity, status, isManual
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    ).run(
      slotId,
      doctorId,
      date,
      startTime,
      endTime,
      visitType,
      visitType === "video"
        ? "مشاوره تصویری"
        : visitType === "phone"
          ? "مشاوره تلفنی"
          : "مشاوره حضوری",
      1,
      "available",
      1,
    );

    const slot = db
      .prepare("SELECT * FROM available_slots WHERE id = ?")
      .get(slotId) as any;
    return {
      success: true,
      slot: {
        ...slot,
        dateFormatted: formatPersianDate(slot.date, "full"),
        type: slot.visitType,
        isBooked: false,
        isManual: true,
      },
    };
  }

  public static generateSlots(
    doctorId: string,
    startDateStr?: string,
    weeksCount: number = 4,
  ): { count: number; totalSlots: number } {
    const db = getDatabase();
    const docId = doctorId || "doc-001";
    const startDate = startDateStr || toISODateString(new Date());
    const baseDate = parseISODate(startDate);
    const totalDays = weeksCount * 7;

    const schedules = this.getSchedule(docId);
    const visitTypes = this.getVisitTypes(docId);
    const doctorMatchIds = this.matchDoctorId(docId);

    // Get active blocked periods
    const blocked = db
      .prepare(
        `SELECT * FROM blocked_periods WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")})`,
      )
      .all(...doctorMatchIds) as any[];

    // Get existing appointments
    const appointments = db
      .prepare(
        `SELECT * FROM appointments WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")}) AND status != 'cancelled'`,
      )
      .all(...doctorMatchIds) as any[];

    let newCount = 0;
    db.exec("BEGIN TRANSACTION;");
    try {
      const insertSlotStmt = db.prepare(`
        INSERT OR IGNORE INTO available_slots (
          id, doctorId, date, startTime, endTime, visitType, typeTitle, capacity, status, appointmentId, isManual
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
      `);

      for (let dayOffset = 0; dayOffset < totalDays; dayOffset++) {
        const d = addDays(baseDate, dayOffset);
        const currentDateStr = toISODateString(d);
        const weekdayIdx = getPersianWeekdayIndex(d);
        const daySched = schedules.find((s) => s.dayIndex === weekdayIdx);

        if (!daySched || !daySched.enabled || !daySched.slots) continue;

        // Check full day blocked
        const isDayBlocked = blocked.some(
          (b) =>
            b.isAllDay &&
            currentDateStr >= b.startDate &&
            currentDateStr <= b.endDate,
        );
        if (isDayBlocked) continue;

        for (const slotDef of daySched.slots) {
          const slotStartMin = timeToMinutes(slotDef.startTime);
          const slotEndMin = timeToMinutes(slotDef.endTime);
          const breakMins = slotDef.breakMinutes || 0;

          const primaryTypeKey = slotDef.allowedTypes?.[0] || "video";
          const typeConf =
            visitTypes.find((v) => v.id === primaryTypeKey) || visitTypes[0];
          const dur = typeConf?.durationMinutes || 30;
          const step = dur + breakMins;

          let cursor = slotStartMin;
          while (cursor + dur <= slotEndMin) {
            const sTime = minutesToTime(cursor);
            const eTime = minutesToTime(cursor + dur);

            // Check hourly blocked
            const isBlocked = blocked.some(
              (b) =>
                currentDateStr >= b.startDate &&
                currentDateStr <= b.endDate &&
                (b.isAllDay ||
                  (b.startTime &&
                    b.endTime &&
                    isTimeIntervalOverlap(
                      sTime,
                      eTime,
                      b.startTime,
                      b.endTime,
                    ))),
            );

            if (!isBlocked) {
              const matchedApt = appointments.find(
                (a) =>
                  a.appointmentDate === currentDateStr &&
                  isTimeIntervalOverlap(a.startTime, a.endTime, sTime, eTime),
              );

              const slotId = `slot-${docId}-${currentDateStr}-${sTime.replace(":", "")}`;
              const res = insertSlotStmt.run(
                slotId,
                docId,
                currentDateStr,
                sTime,
                eTime,
                typeConf.id,
                typeConf.title,
                1,
                matchedApt ? "booked" : "available",
                matchedApt ? matchedApt.id : null,
              );

              if (res.changes > 0) newCount++;
            }

            cursor += step;
          }
        }
      }

      db.exec("COMMIT;");
      const totalCountRow = db
        .prepare(
          `SELECT COUNT(*) as count FROM available_slots WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")})`,
        )
        .get(...doctorMatchIds) as { count: number };

      return { count: newCount, totalSlots: totalCountRow.count };
    } catch (err) {
      db.exec("ROLLBACK;");
      console.error("Error generating slots:", err);
      return { count: 0, totalSlots: 0 };
    }
  }

  public static removeSlot(slotId: string): {
    success: boolean;
    error?: string;
  } {
    const db = getDatabase();
    const slot = db
      .prepare("SELECT * FROM available_slots WHERE id = ?")
      .get(slotId) as any;
    if (!slot) return { success: false, error: "زمان آزاد یافت نشد." };
    if (slot.status === "booked" || slot.appointmentId) {
      return {
        success: false,
        error: "این زمان توسط بیمار رزرو شده است و امکان حذف مستقیم ندارد.",
      };
    }

    db.prepare("DELETE FROM available_slots WHERE id = ?").run(slotId);
    return { success: true };
  }

  // ==========================================
  // BLOCKED PERIODS
  // ==========================================

  public static getBlockedPeriods(doctorId: string): any[] {
    const db = getDatabase();
    const matchIds = this.matchDoctorId(doctorId);
    return db
      .prepare(
        `SELECT * FROM blocked_periods 
         WHERE doctorId IN (${matchIds.map(() => "?").join(",")}) 
         ORDER BY startDate ASC`,
      )
      .all(...matchIds) as any[];
  }

  public static addBlockedPeriod(data: any): {
    success: boolean;
    period?: any;
    affectedAppointments: any[];
  } {
    const db = getDatabase();
    const doctorId = data.doctorId || "doc-001";
    const startDate = data.startDate;
    const endDate = data.endDate || startDate;
    const startTime = data.startTime;
    const endTime = data.endTime;
    const isAllDay = data.isAllDay ? 1 : 0;
    const title = data.title || "بازه زمانی مسدود شده";
    const reason = data.reason || "علت ثبت نشده";
    const type = data.type || "holiday";

    const doctorMatchIds = this.matchDoctorId(doctorId);

    // Check affected appointments
    const appointments = db
      .prepare(
        `SELECT * FROM appointments 
         WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")}) 
         AND appointmentDate >= ? AND appointmentDate <= ? 
         AND status != 'cancelled'`,
      )
      .all(...doctorMatchIds, startDate, endDate) as any[];

    const affectedAppointments = appointments.filter((apt) => {
      if (isAllDay) return true;
      if (startTime && endTime) {
        return isTimeIntervalOverlap(
          apt.startTime,
          apt.endTime,
          startTime,
          endTime,
        );
      }
      return true;
    });

    const id = `block-${Date.now()}`;
    db.exec("BEGIN TRANSACTION;");
    try {
      db.prepare(
        `
        INSERT INTO blocked_periods (
          id, doctorId, title, type, startDate, endDate, startTime, endTime, isAllDay, reason
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      ).run(
        id,
        doctorId,
        title,
        type,
        startDate,
        endDate,
        startTime || null,
        endTime || null,
        isAllDay,
        reason,
      );

      // Mark affected available slots as blocked
      db.prepare(
        `
        UPDATE available_slots 
        SET status = 'blocked' 
        WHERE doctorId IN (${doctorMatchIds.map(() => "?").join(",")}) 
        AND date >= ? AND date <= ? AND status = 'available'
      `,
      ).run(...doctorMatchIds, startDate, endDate);

      db.exec("COMMIT;");
      const period = db
        .prepare("SELECT * FROM blocked_periods WHERE id = ?")
        .get(id);
      return { success: true, period, affectedAppointments };
    } catch (err) {
      db.exec("ROLLBACK;");
      return { success: false, affectedAppointments: [] };
    }
  }

  public static removeBlockedPeriod(id: string): boolean {
    const db = getDatabase();
    const period = db
      .prepare("SELECT * FROM blocked_periods WHERE id = ?")
      .get(id) as any;
    if (!period) return false;

    db.exec("BEGIN TRANSACTION;");
    try {
      db.prepare("DELETE FROM blocked_periods WHERE id = ?").run(id);
      // Restore slots to available if not booked
      db.prepare(
        `
        UPDATE available_slots 
        SET status = 'available' 
        WHERE date >= ? AND date <= ? AND status = 'blocked' AND appointmentId IS NULL
      `,
      ).run(period.startDate, period.endDate);

      db.exec("COMMIT;");
      return true;
    } catch (err) {
      db.exec("ROLLBACK;");
      return false;
    }
  }

  // ==========================================
  // ADMIN DASHBOARD & MONITORING
  // ==========================================

  public static getAdminStats(): any {
    const db = getDatabase();
    const todayStr = toISODateString(new Date());

    const totalApts = (
      db.prepare("SELECT COUNT(*) as count FROM appointments").get() as any
    ).count;
    const todayApts = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM appointments WHERE appointmentDate = ?",
        )
        .get(todayStr) as any
    ).count;
    const activeRooms = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM appointments WHERE appointmentDate = ? AND status IN ('in_progress', 'in_waiting')",
        )
        .get(todayStr) as any
    ).count;
    const completedApts = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM appointments WHERE status = 'completed'",
        )
        .get() as any
    ).count;
    const cancelledApts = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM appointments WHERE status = 'cancelled'",
        )
        .get() as any
    ).count;
    const revenue =
      (
        db
          .prepare(
            "SELECT SUM(price) as total FROM appointments WHERE status != 'cancelled'",
          )
          .get() as any
      ).total || 0;

    const totalDoctors = (
      db.prepare("SELECT COUNT(*) as count FROM doctors").get() as any
    ).count;
    const totalPatients = (
      db.prepare("SELECT COUNT(*) as count FROM patients").get() as any
    ).count;

    return {
      totalAppointments: totalApts,
      todayAppointments: todayApts,
      activeRooms,
      completedAppointments: completedApts,
      cancelledAppointments: cancelledApts,
      totalRevenue: revenue,
      totalDoctors,
      totalPatients,
    };
  }

  public static getAdminDoctors(): any[] {
    const db = getDatabase();
    const rows = db
      .prepare("SELECT * FROM doctors ORDER BY name ASC")
      .all() as any[];
    return rows.map((doc) => {
      const matchIds = this.matchDoctorId(doc.id);
      const aptCount = (
        db
          .prepare(
            `SELECT COUNT(*) as count FROM appointments WHERE doctorId IN (${matchIds.map(() => "?").join(",")})`,
          )
          .get(...matchIds) as any
      ).count;

      return {
        ...doc,
        totalAppointments: aptCount,
        appointmentCount: aptCount,
      };
    });
  }

  public static getAdminPatients(): any[] {
    const db = getDatabase();
    const rows = db
      .prepare("SELECT * FROM patients ORDER BY name ASC")
      .all() as any[];
    return rows.map((pt) => {
      const aptCount = (
        db
          .prepare(
            "SELECT COUNT(*) as count FROM appointments WHERE patientId = ?",
          )
          .get(pt.id) as any
      ).count;
      return {
        ...pt,
        totalAppointments: aptCount,
      };
    });
  }

  // ==========================================
  // PUBLIC DOCTOR DIRECTORY & PROFILE
  // ==========================================

  public static getPublicDoctors(): any[] {
    const db = getDatabase();
    const rows = db
      .prepare("SELECT * FROM doctors ORDER BY name ASC")
      .all() as any[];
    const uniqueMap = new Map<string, any>();

    for (const r of rows) {
      // If doc-1 is present, ignore doc-001 duplicate in public listing
      const cleanKey = r.id === "doc-001" ? "doc-1" : r.id;
      if (!uniqueMap.has(cleanKey)) {
        let profile: any = {};
        try {
          if (r.profileJson) profile = JSON.parse(r.profileJson);
        } catch {}

        uniqueMap.set(cleanKey, {
          id: r.id,
          name: r.name,
          title: profile.title || r.specialty,
          specialty: r.specialty,
          hospital: r.hospital,
          avatar: r.avatar,
          medicalCouncilCode:
            r.medicalCouncilCode || profile.councilCode || "ن-۹۹۰۰۰",
          councilCode: r.medicalCouncilCode || profile.councilCode || "ن-۹۹۰۰۰",
          rating: r.rating || 4.9,
          ratingCount: profile.ratingCount || 350,
          consultationCount: profile.consultationCount || "۱,۵۰۰",
          consultationCountNum: profile.consultationCountNum || 1500,
          satisfactionRate: profile.satisfactionRate || "۹۸٪",
          isOnline: profile.isOnline !== undefined ? profile.isOnline : true,
          availableToday:
            profile.availableToday !== undefined
              ? profile.availableToday
              : true,
          gender: profile.gender || "female",
          category: profile.category || "cardiology",
          categoryLabel: profile.categoryLabel || "قلب و عروق",
          subSpecialty: profile.subSpecialty || "",
          experienceYears: profile.experienceYears || 15,
          experienceText: profile.experienceText || "۱۵ سال سابقه طبابت تخصصی",
          city: profile.city || "تهران",
          nextAvailableSlot: profile.nextAvailableSlot || "امروز، ۱۷:۰۰",
          consultationTypes: profile.consultationTypes || [
            "video",
            "phone",
            "in_person",
          ],
          consultationTypeLabels: profile.consultationTypeLabels || [
            "مشاوره تصویری",
            "تماس تلفنی",
            "مطب حضوری",
          ],
          pricing: profile.pricing || {
            video: 350000,
            phone: 280000,
            in_person: 450000,
          },
          bio: profile.bio || "متخصص باسابقه در حوزه سلامت و درمان سالمندان.",
          focusDiseases: profile.focusDiseases || [
            "پایش سلامت عمومی",
            "تنظیم دارو",
          ],
          education: profile.education || [],
          clinics: profile.clinics || [
            {
              name: r.hospital,
              address: "تهران، مرکز تخصصی سلامت پناه",
              days: "شنبه تا چهارشنبه",
            },
          ],
        });
      }
    }

    return Array.from(uniqueMap.values());
  }

  public static getPublicDoctor(id: string): any | null {
    const list = this.getPublicDoctors();
    const cleanNum = parseInt(id.replace(/[^0-9]/g, ""), 10);
    return (
      list.find((d) => {
        if (d.id === id) return true;
        const dNum = parseInt(d.id.replace(/[^0-9]/g, ""), 10);
        return !isNaN(cleanNum) && !isNaN(dNum) && cleanNum === dNum;
      }) || null
    );
  }

  // ==========================================
  // DOCTOR PATIENTS & PRESCRIPTION MODULE
  // ==========================================

  public static getDoctorPatients(doctorId?: string, search?: string): any[] {
    const db = getDatabase();
    let query = "SELECT * FROM patients";
    const params: any[] = [];

    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      query +=
        " WHERE name LIKE ? OR nationalCode LIKE ? OR phone LIKE ? OR id LIKE ?";
      params.push(q, q, q, q);
    }
    query += " ORDER BY name ASC";

    const rows = db.prepare(query).all(...params) as any[];

    return rows.map((p) => {
      let profile: any = {};
      try {
        if (p.profileJson) profile = JSON.parse(p.profileJson);
      } catch {}

      const cleanNationalId =
        p.nationalCode || profile.nationalCode || profile.nationalId || null;
      const gender =
        profile.gender ||
        (p.name.includes("زهرا") ||
        p.name.includes("فاطمه") ||
        p.name.includes("سارا") ||
        p.name.includes("مهین") ||
        p.name.includes("خانم")
          ? "زن"
          : "مرد");
      const allergies =
        Array.isArray(profile.allergies) && profile.allergies.length > 0
          ? profile.allergies
          : Array.isArray(profile.drugAllergies) &&
              profile.drugAllergies.length > 0
            ? profile.drugAllergies
            : p.id === "pt-001"
              ? ["پنی‌سیلین و مشتقات بتا-لاکتام", "سولفونامیدها"]
              : [];
      const chronicConditions = Array.isArray(profile.chronicConditions)
        ? profile.chronicConditions
        : Array.isArray(profile.chronicDiseases)
          ? profile.chronicDiseases
          : profile.condition
            ? [profile.condition]
            : [];

      return {
        id: p.id,
        name: p.name,
        phone: p.phone,
        age: p.age || 70,
        nationalId: cleanNationalId,
        nationalCode: cleanNationalId,
        gender,
        weight: profile.weight || null,
        bloodType: profile.bloodType || null,
        insurance:
          profile.insurance || "بیمه سلامت ایرانیان • صندوق همگانی (فعال)",
        allergies,
        chronicConditions,
        chronicDiseases: chronicConditions,
        emergencyContact: profile.emergencyContact || null,
        createdAt: p.createdAt,
      };
    });
  }

  public static getPrescriptions(
    doctorId?: string,
    patientId?: string,
    appointmentId?: string,
  ): any[] {
    const db = getDatabase();
    let query = `
      SELECT p.*, d.name AS doctorName, d.specialty AS doctorSpecialty, d.avatar AS doctorAvatar
      FROM prescriptions p
      LEFT JOIN doctors d ON p.doctorId = d.id
    `;
    const conditions: string[] = [];
    const params: any[] = [];

    if (appointmentId && appointmentId !== "all") {
      if (doctorId && doctorId !== "all") {
        const matchIds = this.matchDoctorId(doctorId);
        conditions.push(
          `(p.appointmentId = ? OR (p.doctorId IN (${matchIds.map(() => "?").join(",")}) AND (p.appointmentId IS NULL OR p.appointmentId = '')))`,
        );
        params.push(appointmentId, ...matchIds);
      } else {
        conditions.push("p.appointmentId = ?");
        params.push(appointmentId);
      }
    } else if (doctorId && doctorId !== "all") {
      const matchIds = this.matchDoctorId(doctorId);
      conditions.push(`p.doctorId IN (${matchIds.map(() => "?").join(",")})`);
      params.push(...matchIds);
    }

    if (patientId && patientId !== "all") {
      conditions.push("p.patientId = ?");
      params.push(patientId);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }

    query += " ORDER BY p.createdAt DESC";

    const rows = db.prepare(query).all(...params) as any[];
    return rows.map((r) => {
      let items: any[] = [];
      try {
        if (r.itemsJson) items = JSON.parse(r.itemsJson);
      } catch {}
      return {
        ...r,
        items,
      };
    });
  }

  public static createPrescription(data: {
    doctorId: string;
    patientId: string;
    patientName?: string;
    patientNationalId?: string;
    appointmentId?: string;
    diagnosis?: string;
    items: any[];
    notes?: string;
    status?: string;
    prescTypeId?: number;
    terminology?: string;
    siamId?: string;
    docMdid?: string;
  }): { success: boolean; prescription?: any; error?: string } {
    const db = getDatabase();

    if (!data.doctorId) {
      return { success: false, error: "شناسه پزشک الزامی است." };
    }
    if (!data.patientId) {
      return { success: false, error: "انتخاب بیمار الزامی است." };
    }
    if (!Array.isArray(data.items) || data.items.length === 0) {
      return {
        success: false,
        error: "حداقل یک قلم دارو یا خدمت پاراکلینیک باید به نسخه افزوده شود.",
      };
    }

    let patientName = data.patientName;
    let patientNationalId = data.patientNationalId;
    if (!patientName || !patientNationalId) {
      const patient = db
        .prepare("SELECT * FROM patients WHERE id = ?")
        .get(data.patientId) as any;
      if (patient) {
        patientName = patientName || patient.name;
        patientNationalId = patientNationalId || patient.nationalCode;
      }
    }

    const cleanNationalId = TaminGatewayService.normalizeNationalCode(patientNationalId || "");

    const id = `rx-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const trackingCode = `EP-${Math.floor(100000 + Math.random() * 900000)}`;
    const headEprscId = `9149${Math.floor(100000 + Math.random() * 900000)}`;
    const nowIso = new Date().toISOString();
    const itemsJson = JSON.stringify(data.items);
    const status = data.status || "submitted";
    const prescTypeId = data.prescTypeId || 1;
    const terminology = data.terminology || "SNOMED";
    const docMdid = data.docMdid || "84912";
    const siamId = data.siamId || "10023456";

    // Calculate tariffs & insurance splits
    let totalRequestPrice = 0;
    let insuranceSharePrice = 0;
    let patientAmount = 0;

    for (const item of data.items) {
      const qty = Number(item.quantity || item.srvQty) || 1;
      const price = Number(item.itemPrice || item.price) || 450000;
      const isPrice =
        item.insurancePrice !== undefined
          ? Number(item.insurancePrice)
          : Math.round(price * 0.7);
      const ptPrice =
        item.patientAmount !== undefined
          ? Number(item.patientAmount)
          : price - isPrice;

      totalRequestPrice += price * qty;
      insuranceSharePrice += isPrice * qty;
      patientAmount += ptPrice * qty;
    }

    const taminEnvelope = TaminGatewayService.buildEnvelope({
      head_EPRSC_ID: headEprscId,
      trackingCode,
      prescType: prescTypeId,
      terminology,
      totalRequestPrice,
      insuranceSharePrice,
      patientAmount,
      taminStatus: "REGISTERED",
      itemsCount: data.items.length,
    });
    const rawEnvelopeJson = JSON.stringify(taminEnvelope);

    try {
      db.prepare(
        `
        INSERT INTO prescriptions (
          id, trackingCode, doctorId, patientId, appointmentId,
          patientName, patientNationalId, diagnosis, itemsJson, notes,
          status, head_eprsc_id, tracking_code, presc_type_id, terminology,
          patient_national_code, doc_mdid, siam_id, total_request_price,
          insurance_share_price, patient_amount, tamin_status, raw_tamin_envelope,
          createdAt, updatedAt
        ) VALUES (
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?
        )
      `,
      ).run(
        id,
        trackingCode,
        data.doctorId,
        data.patientId,
        data.appointmentId || null,
        patientName || "بیمار ناشناس",
        patientNationalId || null,
        data.diagnosis || "مشاوره عمومی و پایش دارویی",
        itemsJson,
        data.notes || null,
        status,
        headEprscId,
        trackingCode,
        prescTypeId,
        terminology,
        cleanNationalId,
        docMdid,
        siamId,
        totalRequestPrice,
        insuranceSharePrice,
        patientAmount,
        "REGISTERED",
        rawEnvelopeJson,
        nowIso,
        nowIso,
      );

      // Insert each item into prescription_items
      const insertItemStmt = db.prepare(`
        INSERT INTO prescription_items (
          id, prescriptionId, srvType, srvCode, srvName, srvQty,
          formCode, drugAmntId, drugInstId, doseCode, methodUsageId,
          icd10Code, itemPrice, insurancePrice, patientAmount, comment, createdAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (let i = 0; i < data.items.length; i++) {
        const it = data.items[i];
        const itemId = `item-${id}-${i + 1}`;
        const qty = Number(it.quantity || it.srvQty) || 1;
        const price = Number(it.itemPrice || it.price) || 450000;
        const isPrice =
          it.insurancePrice !== undefined
            ? Number(it.insurancePrice)
            : Math.round(price * 0.7);
        const ptPrice =
          it.patientAmount !== undefined
            ? Number(it.patientAmount)
            : price - isPrice;

        insertItemStmt.run(
          itemId,
          id,
          it.srvType || "01",
          it.srvCode || it.drugId || `code-${i + 1}`,
          it.srvName || it.nameFa || it.nameEn || "قلم دارویی",
          qty,
          it.formCode || it.form || "01",
          it.drugAmntId || null,
          it.drugInstId || null,
          it.doseCode || null,
          it.methodUsageId || null,
          it.icd10Code || null,
          price,
          isPrice,
          ptPrice,
          it.note || it.comment || null,
          nowIso,
        );
      }

      // Record in tamin_eprescriptions
      db.prepare(`
        INSERT INTO tamin_eprescriptions (
          head_eprsc_id, tracking_code, prescription_id, presc_type_id,
          terminology, patient_national_code, doc_id, doc_mdid,
          doc_national_code, doc_mobile_no, siam_id, presc_date,
          expire_date, total_request_price, insurance_share_price,
          patient_amount, tamin_status, raw_tamin_envelope, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        headEprscId,
        trackingCode,
        id,
        prescTypeId,
        terminology,
        cleanNationalId,
        data.doctorId,
        docMdid,
        "0012345678",
        "09122222222",
        siamId,
        toISODateString(new Date()),
        "14061229",
        totalRequestPrice,
        insuranceSharePrice,
        patientAmount,
        "REGISTERED",
        rawEnvelopeJson,
        nowIso,
        nowIso,
      );

      const created = db
        .prepare("SELECT * FROM prescriptions WHERE id = ?")
        .get(id) as any;
      return {
        success: true,
        prescription: {
          ...created,
          items: data.items,
        },
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || "خطا در ثبت نسخه در پایگاه داده.",
      };
    }
  }

  public static getPharmacopoeia(search?: string): any[] {
    if (!search || !search.trim()) {
      return IRAN_PHARMACOPOEIA;
    }
    const q = search.trim().toLowerCase();
    return IRAN_PHARMACOPOEIA.filter(
      (d) =>
        d.nameFa.toLowerCase().includes(q) ||
        d.nameEn.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q),
    );
  }

  // ==========================================
  // TAMIN GATEWAY DIRECT METHODS
  // ==========================================

  public static taminAuthorizePkce(params: any) {
    return TaminGatewayService.authorizePkce(params);
  }

  public static taminExchangeToken(params: any) {
    return TaminGatewayService.exchangeToken(params);
  }

  public static taminGetPatientDeserveInfo(params: any) {
    return TaminGatewayService.getPatientDeserveInfo(params);
  }

  public static taminGetMedicationInstructions(formCode: string) {
    return TaminGatewayService.getMedicationInstructionsByDosageForm(formCode);
  }

  public static taminGetBasicCatalogs() {
    return TaminGatewayService.getBasicCatalogs();
  }

  public static taminSendEpresc(payload: any) {
    return TaminGatewayService.sendEpresc(payload);
  }

  public static taminGetEprescDetail(params: any) {
    return TaminGatewayService.getEprescDetail(params);
  }

  public static taminEditEpresc(headEprscId: string, payload: any) {
    return TaminGatewayService.editEpresc(headEprscId, payload);
  }

  public static taminDeleteEpresc(headEprscId: string, cancelReason?: string) {
    return TaminGatewayService.deleteEpresc(headEprscId, cancelReason);
  }

  public static taminRequestParaclinicList(params: any) {
    return TaminGatewayService.requestParaclinicList(params);
  }

  public static taminConfirmParaclinicPresc(params: any) {
    return TaminGatewayService.confirmParaclinicPresc(params);
  }
}

export { IRAN_PHARMACOPOEIA };
