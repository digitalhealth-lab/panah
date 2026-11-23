/**
 * SQLite Database Schema and Table Initialization for panah
 */

import { DatabaseSync } from "node:sqlite";
import { getDatabase } from "./database.ts";

export function initializeDatabase(db?: DatabaseSync): void {
  const database = db || getDatabase();

  database.exec(`
    -- 1. DOCTORS TABLE
    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      specialty TEXT,
      hospital TEXT,
      avatar TEXT,
      medicalCouncilCode TEXT,
      rating REAL DEFAULT 4.9,
      profileJson TEXT,
      createdAt TEXT DEFAULT (datetime('now'))
    );

    -- 2. PATIENTS TABLE
    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      age INTEGER DEFAULT 70,
      nationalCode TEXT,
      profileJson TEXT,
      createdAt TEXT DEFAULT (datetime('now'))
    );

    -- 3. APPOINTMENTS TABLE
    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      doctorId TEXT NOT NULL,
      patientId TEXT NOT NULL,
      patientName TEXT NOT NULL,
      patientPhone TEXT,
      patientAge INTEGER,
      doctorName TEXT,
      doctorSpecialty TEXT,
      appointmentDate TEXT NOT NULL, -- YYYY-MM-DD
      dateFormatted TEXT,
      startTime TEXT NOT NULL,        -- HH:mm
      endTime TEXT NOT NULL,          -- HH:mm
      visitType TEXT NOT NULL,        -- video, phone, in_person, text, vip
      typeTitle TEXT,
      status TEXT NOT NULL,           -- pending_confirmation, confirmed, in_waiting, in_progress, completed, cancelled, no_show
      price INTEGER DEFAULT 0,
      reason TEXT,
      meetingLink TEXT,
      cancellationReason TEXT,
      cancelledAt TEXT,
      rescheduledFrom TEXT,          -- JSON string of previous timing
      notes TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (doctorId) REFERENCES doctors (id) ON DELETE CASCADE,
      FOREIGN KEY (patientId) REFERENCES patients (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_appointments_doctor_date ON appointments (doctorId, appointmentDate);
    CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments (patientId);
    CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments (status);

    -- 4. WEEKLY SCHEDULES TABLE
    CREATE TABLE IF NOT EXISTS weekly_schedules (
      id TEXT PRIMARY KEY,
      doctorId TEXT NOT NULL,
      dayOfWeek INTEGER NOT NULL,     -- 0: شنبه, 1: یکشنبه, ..., 6: جمعه
      dayName TEXT NOT NULL,
      isActive INTEGER NOT NULL DEFAULT 1,
      slotsJson TEXT NOT NULL,        -- JSON array of DayTimeSlot
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (doctorId) REFERENCES doctors (id) ON DELETE CASCADE,
      UNIQUE(doctorId, dayOfWeek)
    );

    -- 5. VISIT TYPE CONFIGS TABLE
    CREATE TABLE IF NOT EXISTS visit_type_configs (
      id TEXT PRIMARY KEY,
      doctorId TEXT NOT NULL,
      visitType TEXT NOT NULL,
      title TEXT NOT NULL,
      isActive INTEGER NOT NULL DEFAULT 1,
      duration INTEGER NOT NULL DEFAULT 30,
      price INTEGER NOT NULL DEFAULT 350000,
      capacity INTEGER NOT NULL DEFAULT 1,
      description TEXT,
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (doctorId) REFERENCES doctors (id) ON DELETE CASCADE,
      UNIQUE(doctorId, visitType)
    );

    -- 6. AVAILABLE SLOTS TABLE
    CREATE TABLE IF NOT EXISTS available_slots (
      id TEXT PRIMARY KEY,
      doctorId TEXT NOT NULL,
      date TEXT NOT NULL,             -- YYYY-MM-DD
      startTime TEXT NOT NULL,        -- HH:mm
      endTime TEXT NOT NULL,          -- HH:mm
      visitType TEXT NOT NULL,
      typeTitle TEXT,
      capacity INTEGER DEFAULT 1,
      status TEXT DEFAULT 'available', -- available, booked, blocked
      appointmentId TEXT,
      isManual INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (doctorId) REFERENCES doctors (id) ON DELETE CASCADE,
      FOREIGN KEY (appointmentId) REFERENCES appointments (id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_slots_doctor_date ON available_slots (doctorId, date);

    -- 7. BLOCKED PERIODS TABLE
    CREATE TABLE IF NOT EXISTS blocked_periods (
      id TEXT PRIMARY KEY,
      doctorId TEXT NOT NULL,
      title TEXT NOT NULL,
      type TEXT DEFAULT 'holiday',    -- holiday, leave, blocked_slot, custom_exception
      startDate TEXT NOT NULL,        -- YYYY-MM-DD
      endDate TEXT NOT NULL,          -- YYYY-MM-DD
      startTime TEXT,                 -- HH:mm
      endTime TEXT,                   -- HH:mm
      isAllDay INTEGER DEFAULT 1,
      reason TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (doctorId) REFERENCES doctors (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_blocked_doctor_date ON blocked_periods (doctorId, startDate, endDate);

    -- 8. APPOINTMENT HISTORY TABLE
    CREATE TABLE IF NOT EXISTS appointment_history (
      id TEXT PRIMARY KEY,
      appointmentId TEXT NOT NULL,
      previousStatus TEXT,
      newStatus TEXT,
      previousDate TEXT,
      newDate TEXT,
      description TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (appointmentId) REFERENCES appointments (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_history_appointment ON appointment_history (appointmentId);

    -- 9. PRESCRIPTIONS TABLE
    CREATE TABLE IF NOT EXISTS prescriptions (
      id TEXT PRIMARY KEY,
      trackingCode TEXT UNIQUE NOT NULL,
      doctorId TEXT NOT NULL,
      patientId TEXT NOT NULL,
      appointmentId TEXT,
      patientName TEXT NOT NULL,
      patientNationalId TEXT,
      diagnosis TEXT,
      itemsJson TEXT NOT NULL,
      notes TEXT,
      status TEXT DEFAULT 'submitted',
      head_eprsc_id TEXT,
      tracking_code TEXT,
      presc_type_id INTEGER DEFAULT 1,
      terminology TEXT DEFAULT 'SNOMED',
      patient_national_code TEXT,
      doc_mdid TEXT,
      siam_id TEXT,
      total_request_price INTEGER DEFAULT 0,
      insurance_share_price INTEGER DEFAULT 0,
      patient_amount INTEGER DEFAULT 0,
      tamin_status TEXT DEFAULT 'REGISTERED',
      raw_tamin_envelope TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (doctorId) REFERENCES doctors (id) ON DELETE CASCADE,
      FOREIGN KEY (patientId) REFERENCES patients (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_prescriptions_doctor ON prescriptions (doctorId);
    CREATE INDEX IF NOT EXISTS idx_prescriptions_patient ON prescriptions (patientId);
    CREATE INDEX IF NOT EXISTS idx_prescriptions_tracking ON prescriptions (trackingCode);

    -- 10. PRESCRIPTION ITEMS TABLE (Tamin & SNOMED Coded Items)
    CREATE TABLE IF NOT EXISTS prescription_items (
      id TEXT PRIMARY KEY,
      prescriptionId TEXT NOT NULL,
      srvType TEXT NOT NULL DEFAULT '01',
      srvCode TEXT NOT NULL,
      srvName TEXT,
      srvQty INTEGER NOT NULL DEFAULT 1,
      formCode TEXT,
      drugAmntId TEXT,
      drugInstId TEXT,
      doseCode TEXT,
      methodUsageId TEXT,
      icd10Code TEXT,
      itemPrice INTEGER DEFAULT 0,
      insurancePrice INTEGER DEFAULT 0,
      patientAmount INTEGER DEFAULT 0,
      comment TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (prescriptionId) REFERENCES prescriptions (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_prescription_items_presc ON prescription_items (prescriptionId);
    CREATE INDEX IF NOT EXISTS idx_prescription_items_code ON prescription_items (srvCode);

    -- 11. TAMIN E-PRESCRIPTIONS AUDIT & HEADER TABLE
    CREATE TABLE IF NOT EXISTS tamin_eprescriptions (
      head_eprsc_id TEXT PRIMARY KEY,
      tracking_code TEXT UNIQUE NOT NULL,
      prescription_id TEXT,
      presc_type_id INTEGER NOT NULL DEFAULT 1,
      terminology TEXT NOT NULL DEFAULT 'SNOMED',
      patient_national_code TEXT NOT NULL,
      doc_id TEXT NOT NULL,
      doc_mdid TEXT,
      doc_national_code TEXT,
      doc_mobile_no TEXT,
      siam_id TEXT,
      presc_date TEXT NOT NULL,
      expire_date TEXT,
      total_request_price INTEGER DEFAULT 0,
      insurance_share_price INTEGER DEFAULT 0,
      patient_amount INTEGER DEFAULT 0,
      tamin_status TEXT NOT NULL DEFAULT 'REGISTERED',
      raw_tamin_envelope TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (prescription_id) REFERENCES prescriptions (id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tamin_epresc_tracking ON tamin_eprescriptions (tracking_code);
    CREATE INDEX IF NOT EXISTS idx_tamin_epresc_patient ON tamin_eprescriptions (patient_national_code);
  `);

  // Safe migration for existing SQLite databases
  migratePrescriptionColumns(database);

  // Indexes that depend on migrated columns
  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_prescriptions_head_eprsc ON prescriptions (head_eprsc_id);
  `);
}

function migratePrescriptionColumns(database: DatabaseSync): void {
  try {
    const columns = database
      .prepare("PRAGMA table_info(prescriptions)")
      .all() as { name: string }[];
    const columnNames = new Set(columns.map((c) => c.name));

    const columnsToAdd: { name: string; type: string }[] = [
      { name: "head_eprsc_id", type: "TEXT" },
      { name: "tracking_code", type: "TEXT" },
      { name: "presc_type_id", type: "INTEGER DEFAULT 1" },
      { name: "terminology", type: "TEXT DEFAULT 'SNOMED'" },
      { name: "patient_national_code", type: "TEXT" },
      { name: "doc_mdid", type: "TEXT" },
      { name: "siam_id", type: "TEXT" },
      { name: "total_request_price", type: "INTEGER DEFAULT 0" },
      { name: "insurance_share_price", type: "INTEGER DEFAULT 0" },
      { name: "patient_amount", type: "INTEGER DEFAULT 0" },
      { name: "tamin_status", type: "TEXT DEFAULT 'REGISTERED'" },
      { name: "raw_tamin_envelope", type: "TEXT" },
    ];

    for (const col of columnsToAdd) {
      if (!columnNames.has(col.name)) {
        database.exec(`ALTER TABLE prescriptions ADD COLUMN ${col.name} ${col.type};`);
      }
    }
  } catch (err) {
    console.error("Migration error on prescriptions table:", err);
  }
}
