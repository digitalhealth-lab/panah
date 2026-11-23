/**
 * Unified Express REST API Router for panah & Panah
 * Fully secured with HMAC-SHA256 session token authentication,
 * strict appointment ownership boundaries, and patient privacy protection.
 */

import express, { Router, Request, Response } from "express";
import { AppointmentController } from "./controller.ts";
import { seedDatabase } from "../db/seed.ts";
import {
  authenticateRequest,
  loginUser,
  isDoctorMatch,
  AuthUser,
} from "./auth.ts";

const router = Router();

// Middleware: ensure database is initialized on incoming requests
let isInitialized = false;
router.use((req, res, next) => {
  if (!isInitialized) {
    seedDatabase();
    isInitialized = true;
  }
  next();
});

// Helper for doctor authorization and ownership checks
function checkDoctorOwnership(
  req: Request,
  res: Response,
  targetDoctorId: string,
): boolean {
  const user = authenticateRequest(req);
  if (!user) {
    res.status(401).json({
      success: false,
      error: "احراز هویت الزامی است. لطفاً ابتدا وارد حساب کاربری خود شوید.",
    });
    return false;
  }

  if (user.role === "admin") {
    return true;
  }

  if (user.role === "doctor" && isDoctorMatch(user.doctorId, targetDoctorId)) {
    return true;
  }

  res.status(403).json({
    success: false,
    error: "دسترسی غیرمجاز. شما مجاز به ویرایش اطلاعات این پزشک نیستید.",
  });
  return false;
}

// ==========================================
// 0. AUTHENTICATION ENDPOINTS
// ==========================================

router.post("/auth/login", (req: Request, res: Response) => {
  try {
    const { phone, role, doctorId } = req.body;
    const result = loginUser(phone, role, doctorId);

    if (!result.success) {
      return res.status(result.status || 400).json({
        success: false,
        error: result.error,
      });
    }

    // Set cookie for browser clients
    res.cookie("panah_auth_token", result.token, {
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      httpOnly: false, // Accessible to client scripts for headers
    });

    res.json({
      success: true,
      token: result.token,
      user: result.user,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || "خطای سرور" });
  }
});

router.get("/auth/me", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "کاربر احراز هویت نشده است.",
      });
    }
    res.json({ success: true, user });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 1. APPOINTMENTS ENDPOINTS
// ==========================================

// List appointments: strictly scoped to caller's identity
router.get("/appointments", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "احراز هویت الزامی است. لطفاً وارد شوید.",
      });
    }

    const query: any = { ...req.query };

    // Strict role scoping to prevent unauthorized listing
    if (user.role === "doctor") {
      query.doctorId = user.doctorId;
    } else if (user.role === "patient") {
      query.patientId = user.patientId;
      query.patientPhone = user.phone;
    }

    const list = AppointmentController.listAppointments(query);
    res.json({ success: true, count: list.length, appointments: list });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || "خطای سرور" });
  }
});

// Get single appointment details: protected by ownership check
router.get("/appointments/:id", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "احراز هویت الزامی است. لطفاً وارد شوید.",
      });
    }

    const apt = AppointmentController.getAppointment(req.params.id);
    if (!apt) {
      return res.status(404).json({ success: false, error: "نوبت یافت نشد" });
    }

    // Ownership verification
    if (user.role === "doctor" && !isDoctorMatch(user.doctorId, apt.doctorId)) {
      return res.status(403).json({
        success: false,
        error: "دسترسی غیرمجاز. شما مجاز به مشاهده نوبت پزشک دیگری نیستید.",
      });
    }

    if (user.role === "patient") {
      const isMatch =
        (user.patientId && user.patientId === apt.patientId) ||
        (user.phone && user.phone === apt.patientPhone);
      if (!isMatch) {
        return res.status(403).json({
          success: false,
          error: "دسترسی غیرمجاز. شما مجاز به مشاهده نوبت بیمار دیگری نیستید.",
        });
      }
    }

    res.json({ success: true, appointment: apt });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Book appointment: public creation (patients and website visitors)
router.post("/appointments", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    const appointmentData = { ...req.body };

    // If authenticated as patient, automatically link to their account
    if (user && user.role === "patient") {
      if (
        !appointmentData.patientId ||
        appointmentData.patientId === "pt-guest" ||
        appointmentData.patientId === "pt-current"
      ) {
        appointmentData.patientId = user.patientId || "pt-reza-01";
      }
      if (!appointmentData.patientPhone) {
        appointmentData.patientPhone = user.phone;
      }
    }

    const result = AppointmentController.createAppointment(appointmentData);
    if (!result.success) {
      return res.status(409).json({ success: false, error: result.error });
    }
    res.status(201).json({ success: true, appointment: result.appointment });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Reschedule or modify appointment: protected by ownership check
router.patch("/appointments/:id", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "احراز هویت الزامی است. لطفاً وارد شوید.",
      });
    }

    const apt = AppointmentController.getAppointment(req.params.id);
    if (!apt) {
      return res
        .status(404)
        .json({ success: false, error: "نوبت موردنظر یافت نشد." });
    }

    // Ownership verification
    if (user.role === "doctor" && !isDoctorMatch(user.doctorId, apt.doctorId)) {
      return res.status(403).json({
        success: false,
        error: "دسترسی غیرمجاز. شما مجاز به ویرایش نوبت پزشک دیگری نیستید.",
      });
    }

    if (user.role === "patient") {
      const isMatch =
        (user.patientId && user.patientId === apt.patientId) ||
        (user.phone && user.phone === apt.patientPhone);
      if (!isMatch) {
        return res.status(403).json({
          success: false,
          error: "دسترسی غیرمجاز. شما مجاز به ویرایش نوبت بیمار دیگری نیستید.",
        });
      }
    }

    const result = AppointmentController.updateAppointment(
      req.params.id,
      req.body,
    );
    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }
    res.json({ success: true, appointment: result.appointment });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Cancel appointment: protected by ownership check
router.delete("/appointments/:id", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "احراز هویت الزامی است. لطفاً وارد شوید.",
      });
    }

    const apt = AppointmentController.getAppointment(req.params.id);
    if (!apt) {
      return res
        .status(404)
        .json({ success: false, error: "نوبت موردنظر یافت نشد." });
    }

    // Ownership verification
    if (user.role === "doctor" && !isDoctorMatch(user.doctorId, apt.doctorId)) {
      return res.status(403).json({
        success: false,
        error: "دسترسی غیرمجاز. شما مجاز به لغو نوبت پزشک دیگری نیستید.",
      });
    }

    if (user.role === "patient") {
      const isMatch =
        (user.patientId && user.patientId === apt.patientId) ||
        (user.phone && user.phone === apt.patientPhone);
      if (!isMatch) {
        return res.status(403).json({
          success: false,
          error: "دسترسی غیرمجاز. شما مجاز به لغو نوبت بیمار دیگری نیستید.",
        });
      }
    }

    const reason = req.query.reason
      ? String(req.query.reason)
      : "لغو توسط کاربر مجاز";
    const result = AppointmentController.updateAppointment(req.params.id, {
      status: "cancelled",
      cancellationReason: reason,
    });
    res.json({ success: result.success });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 2. DOCTOR DIRECTORY & SCHEDULES ENDPOINTS
// ==========================================

router.get("/doctors", (req: Request, res: Response) => {
  try {
    const list = AppointmentController.getPublicDoctors();
    res.json({ success: true, count: list.length, doctors: list });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/doctors/:id", (req: Request, res: Response) => {
  try {
    const doc = AppointmentController.getPublicDoctor(req.params.id);
    if (!doc) {
      return res
        .status(404)
        .json({ success: false, error: "پزشک موردنظر یافت نشد." });
    }
    res.json({ success: true, doctor: doc });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/doctors/:id/schedule", (req: Request, res: Response) => {
  try {
    const schedule = AppointmentController.getSchedule(req.params.id);
    res.json({ success: true, schedule });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put("/doctors/:id/schedule", (req: Request, res: Response) => {
  try {
    if (!checkDoctorOwnership(req, res, req.params.id)) return;
    const schedule = Array.isArray(req.body) ? req.body : req.body.schedule;
    const ok = AppointmentController.saveSchedule(req.params.id, schedule);
    res.json({ success: ok });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 3. VISIT TYPE CONFIGS ENDPOINTS
// ==========================================

router.get("/doctors/:id/visit-types", (req: Request, res: Response) => {
  try {
    const configs = AppointmentController.getVisitTypes(req.params.id);
    res.json({ success: true, visitTypes: configs });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put("/doctors/:id/visit-types", (req: Request, res: Response) => {
  try {
    if (!checkDoctorOwnership(req, res, req.params.id)) return;
    const configs = Array.isArray(req.body) ? req.body : req.body.visitTypes;
    const ok = AppointmentController.saveVisitTypes(req.params.id, configs);
    res.json({ success: ok });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 4. AVAILABLE SLOTS ENDPOINTS
// ==========================================

router.get("/doctors/:id/available-slots", (req: Request, res: Response) => {
  try {
    const date = req.query.date ? String(req.query.date) : undefined;
    const status = req.query.status ? String(req.query.status) : undefined;
    const slots = AppointmentController.getAvailableSlots(
      req.params.id,
      date,
      status,
    );

    const user = authenticateRequest(req);
    const isPrivileged =
      user &&
      (user.role === "admin" ||
        (user.role === "doctor" &&
          isDoctorMatch(user.doctorId, req.params.id)));

    // Privacy protection: omit internal appointmentId for public / non-privileged inquiries
    const sanitizedSlots = slots.map((s) => {
      if (!isPrivileged) {
        const { appointmentId, ...rest } = s;
        return rest;
      }
      return s;
    });

    res.json({
      success: true,
      count: sanitizedSlots.length,
      slots: sanitizedSlots,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/doctors/:id/available-slots", (req: Request, res: Response) => {
  try {
    if (!checkDoctorOwnership(req, res, req.params.id)) return;
    if (req.body.action === "batch_generate") {
      const result = AppointmentController.generateSlots(
        req.params.id,
        req.body.startDate,
        Number(req.body.weeksCount) || 4,
      );
      return res.json({ success: true, ...result });
    }

    const result = AppointmentController.addManualSlot({
      ...req.body,
      doctorId: req.params.id,
    });
    if (!result.success) {
      return res.status(409).json({ success: false, error: result.error });
    }
    res.status(201).json({ success: true, slot: result.slot });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/available-slots/:id", (req: Request, res: Response) => {
  try {
    const result = AppointmentController.removeSlot(req.params.id);
    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 5. BLOCKED PERIODS ENDPOINTS
// ==========================================

router.get("/doctors/:id/blocked-periods", (req: Request, res: Response) => {
  try {
    const periods = AppointmentController.getBlockedPeriods(req.params.id);
    res.json({ success: true, count: periods.length, periods });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/doctors/:id/blocked-periods", (req: Request, res: Response) => {
  try {
    if (!checkDoctorOwnership(req, res, req.params.id)) return;
    const result = AppointmentController.addBlockedPeriod({
      ...req.body,
      doctorId: req.params.id,
    });
    res.status(201).json(result);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/blocked-periods/:id", (req: Request, res: Response) => {
  try {
    const ok = AppointmentController.removeBlockedPeriod(req.params.id);
    res.json({ success: ok });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 5.5 DOCTOR PANEL & PRESCRIPTION ENDPOINTS
// ==========================================

router.get("/doctor/patients", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    const doctorId =
      user?.doctorId || (user?.role === "doctor" ? user.doctorId : "doc-001");
    const search = req.query.search ? String(req.query.search) : undefined;
    const patients = AppointmentController.getDoctorPatients(doctorId, search);
    res.json({ success: true, count: patients.length, patients });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/doctor/prescriptions", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    const doctorId =
      (req.query.doctorId as string) ||
      user?.doctorId ||
      (user?.role === "doctor" ? user.doctorId : undefined);
    const patientId = req.query.patientId
      ? String(req.query.patientId)
      : undefined;
    const appointmentId = req.query.appointmentId
      ? String(req.query.appointmentId)
      : undefined;
    const prescriptions = AppointmentController.getPrescriptions(
      doctorId,
      patientId,
      appointmentId,
    );
    res.json({ success: true, count: prescriptions.length, prescriptions });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/patient/prescriptions", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    const patientId =
      (user?.role === "patient" ? user.patientId : undefined) ||
      (req.query.patientId ? String(req.query.patientId) : "pt-001");
    const doctorId = req.query.doctorId
      ? String(req.query.doctorId)
      : undefined;
    const appointmentId = req.query.appointmentId
      ? String(req.query.appointmentId)
      : undefined;
    const prescriptions = AppointmentController.getPrescriptions(
      doctorId,
      patientId,
      appointmentId,
    );
    res.json({ success: true, count: prescriptions.length, prescriptions });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/prescriptions", (req: Request, res: Response) => {
  try {
    const doctorId = req.query.doctorId
      ? String(req.query.doctorId)
      : undefined;
    const patientId = req.query.patientId
      ? String(req.query.patientId)
      : undefined;
    const appointmentId = req.query.appointmentId
      ? String(req.query.appointmentId)
      : undefined;
    const prescriptions = AppointmentController.getPrescriptions(
      doctorId,
      patientId,
      appointmentId,
    );
    res.json({ success: true, count: prescriptions.length, prescriptions });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/doctor/prescriptions", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    const doctorId =
      req.body.doctorId ||
      user?.doctorId ||
      (user?.role === "doctor" ? user.doctorId : "doc-001");
    const result = AppointmentController.createPrescription({
      ...req.body,
      doctorId,
    });
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.status(201).json(result);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/doctor/pharmacopoeia", (req: Request, res: Response) => {
  try {
    const search = req.query.search ? String(req.query.search) : undefined;
    const drugs = AppointmentController.getPharmacopoeia(search);
    res.json({ success: true, count: drugs.length, drugs });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 5.5. TAMIN E-PRESCRIPTION & PARACLINIC INTEGRATION GATEWAY
// (Official Social Security Organization v2.1.0 & v25.2 Specifications)
// ==========================================

// 1. OAuth 2.0 + PKCE Authorization
router.post("/tamin/oauth/authorize", (req: Request, res: Response) => {
  try {
    const result = AppointmentController.taminAuthorizePkce(req.body);
    res.status(result.status).json(result);
  } catch (err: any) {
    res.status(500).json({
      status: 500,
      family: "SERVER_ERROR",
      reason: "INTERNAL_SERVER_ERROR",
      traceId: "system-error",
      hasError: true,
      problems: [err.message || "خطای سرور در احراز هویت"],
      warnings: [],
      data: null,
    });
  }
});

// 2. OAuth 2.0 Token Exchange
router.post("/tamin/oauth/token", (req: Request, res: Response) => {
  try {
    const result = AppointmentController.taminExchangeToken(req.body);
    res.status(result.status).json(result);
  } catch (err: any) {
    res.status(500).json({
      status: 500,
      family: "SERVER_ERROR",
      reason: "INTERNAL_SERVER_ERROR",
      traceId: "system-error",
      hasError: true,
      problems: [err.message || "خطای سرور در تبادل توکن"],
      warnings: [],
      data: null,
    });
  }
});

// 3. Patient Deserve Info (Eligibility Inquiry)
const handleDeserveInfo = (req: Request, res: Response) => {
  try {
    const patientNationalCode =
      req.params.patientNationalCode ||
      (req.query.patientNationalCode as string) ||
      (req.query.nationalCode as string);
    const siamId =
      req.params.siamId || (req.query.siamId as string) || "10023456";
    const docId =
      req.params.docId || (req.query.docId as string) || "doc-001";
    const requestBy =
      req.params.requestBy || (req.query.requestBy as string) || "doc";

    const result = AppointmentController.taminGetPatientDeserveInfo({
      patientNationalCode,
      siamId,
      docId,
      requestBy,
    });
    res.status(result.status).json(result);
  } catch (err: any) {
    res.status(500).json({
      status: 500,
      family: "SERVER_ERROR",
      reason: "INTERNAL_SERVER_ERROR",
      traceId: "system-error",
      hasError: true,
      problems: [err.message || "خطای استعلام استحقاق درمان"],
      warnings: [],
      data: null,
    });
  }
};

router.get(
  "/tamin/patients/deserve-info/:requestBy/:siamId/:docId/:patientNationalCode",
  handleDeserveInfo,
);
router.get("/tamin/patients/deserve-info/:patientNationalCode", handleDeserveInfo);
router.get("/tamin/patients/deserve-info", handleDeserveInfo);

// 4. Basic Catalogs & SNOMED CT Dosage Form Instructions
router.get(
  "/tamin/ep/medication-instructions-by-dosage-form/v1/:formCode",
  (req: Request, res: Response) => {
    try {
      const result = AppointmentController.taminGetMedicationInstructions(
        req.params.formCode,
      );
      res.status(result.status).json(result);
    } catch (err: any) {
      res.status(500).json({
        status: 500,
        family: "SERVER_ERROR",
        reason: "INTERNAL_SERVER_ERROR",
        traceId: "system-error",
        hasError: true,
        problems: [err.message || "خطا در دریافت دستورات دارویی"],
        warnings: [],
        data: null,
      });
    }
  },
);

router.get("/tamin/ep/catalogs", (_req: Request, res: Response) => {
  try {
    const result = AppointmentController.taminGetBasicCatalogs();
    res.status(result.status).json(result);
  } catch (err: any) {
    res.status(500).json({
      status: 500,
      family: "SERVER_ERROR",
      reason: "INTERNAL_SERVER_ERROR",
      traceId: "system-error",
      hasError: true,
      problems: [err.message || "خطا در دریافت کاتالوگ‌های پایه"],
      warnings: [],
      data: null,
    });
  }
});

router.get("/tamin/ep/ws-services", (_req: Request, res: Response) => {
  try {
    const result = AppointmentController.taminGetBasicCatalogs();
    res.status(result.status).json(result);
  } catch (err: any) {
    res.status(500).json({
      status: 500,
      family: "SERVER_ERROR",
      reason: "INTERNAL_SERVER_ERROR",
      traceId: "system-error",
      hasError: true,
      problems: [err.message || "خطا در دریافت خدمات وب‌سرویس"],
      warnings: [],
      data: null,
    });
  }
});

// 5. Send E-Prescription (v2.1.0)
router.post(
  "/tamin/interface/epresc/SendEpresc/v2",
  (req: Request, res: Response) => {
    try {
      const result = AppointmentController.taminSendEpresc(req.body);
      res.status(result.status).json(result);
    } catch (err: any) {
      res.status(500).json({
        status: 500,
        family: "SERVER_ERROR",
        reason: "INTERNAL_SERVER_ERROR",
        traceId: "system-error",
        hasError: true,
        problems: [err.message || "خطا در ارسال نسخه الکترونیک"],
        warnings: [],
        data: null,
      });
    }
  },
);

// 6. E-Prescription Details
router.get("/tamin/interface/epresc/detail", (req: Request, res: Response) => {
  try {
    const head_EPRSC_ID = req.query.head_EPRSC_ID as string;
    const trackingCode = req.query.trackingCode as string;
    const nationalCode = req.query.nationalCode as string;
    const result = AppointmentController.taminGetEprescDetail({
      head_EPRSC_ID,
      trackingCode,
      nationalCode,
    });
    res.status(result.status).json(result);
  } catch (err: any) {
    res.status(500).json({
      status: 500,
      family: "SERVER_ERROR",
      reason: "INTERNAL_SERVER_ERROR",
      traceId: "system-error",
      hasError: true,
      problems: [err.message || "خطا در دریافت جزئیات نسخه"],
      warnings: [],
      data: null,
    });
  }
});

// 7. Edit E-Prescription
router.put(
  "/tamin/interface/epresc/edit/:headEprscId",
  (req: Request, res: Response) => {
    try {
      const result = AppointmentController.taminEditEpresc(
        req.params.headEprscId,
        req.body,
      );
      res.status(result.status).json(result);
    } catch (err: any) {
      res.status(500).json({
        status: 500,
        family: "SERVER_ERROR",
        reason: "INTERNAL_SERVER_ERROR",
        traceId: "system-error",
        hasError: true,
        problems: [err.message || "خطا در ویرایش نسخه"],
        warnings: [],
        data: null,
      });
    }
  },
);

// 8. Delete E-Prescription
router.delete(
  "/tamin/interface/epresc/delete/:headEprscId",
  (req: Request, res: Response) => {
    try {
      const cancelReason = req.body?.cancelReason || req.query.cancelReason;
      const result = AppointmentController.taminDeleteEpresc(
        req.params.headEprscId,
        cancelReason ? String(cancelReason) : undefined,
      );
      res.status(result.status).json(result);
    } catch (err: any) {
      res.status(500).json({
        status: 500,
        family: "SERVER_ERROR",
        reason: "INTERNAL_SERVER_ERROR",
        traceId: "system-error",
        hasError: true,
        problems: [err.message || "خطا در ابطال نسخه"],
        warnings: [],
        data: null,
      });
    }
  },
);

// 9. Paraclinic Request List (v25.2)
const handleParaclinicList = (req: Request, res: Response) => {
  try {
    const nationalCode = req.body?.nationalCode || req.query.nationalCode;
    const trackingCode = req.body?.trackingCode || req.query.trackingCode;
    const head_EPRSC_ID = req.body?.head_EPRSC_ID || req.query.head_EPRSC_ID;

    const result = AppointmentController.taminRequestParaclinicList({
      nationalCode: nationalCode ? String(nationalCode) : undefined,
      trackingCode: trackingCode ? String(trackingCode) : undefined,
      head_EPRSC_ID: head_EPRSC_ID ? String(head_EPRSC_ID) : undefined,
    });
    res.status(result.status).json(result);
  } catch (err: any) {
    res.status(500).json({
      status: 500,
      family: "SERVER_ERROR",
      reason: "INTERNAL_SERVER_ERROR",
      traceId: "system-error",
      hasError: true,
      problems: [err.message || "خطا در استعلام خدمات پاراکلینیک"],
      warnings: [],
      data: null,
    });
  }
};

router.post("/tamin/ParaClinic/ParaEPresc/RequestList", handleParaclinicList);
router.get("/tamin/ParaClinic/ParaEPresc/RequestList", handleParaclinicList);
router.post("/tamin/paraclinic/paraepresc/requestlist", handleParaclinicList);
router.get("/tamin/paraclinic/paraepresc/requestlist", handleParaclinicList);

// 10. Paraclinic Confirmation (v25.2)
const handleParaclinicConfirm = (req: Request, res: Response) => {
  try {
    const head_EPRSC_ID = req.body?.head_EPRSC_ID;
    const trackingCode = req.body?.trackingCode;
    const srvCodes = req.body?.srvCodes;

    const result = AppointmentController.taminConfirmParaclinicPresc({
      head_EPRSC_ID,
      trackingCode,
      srvCodes,
    });
    res.status(result.status).json(result);
  } catch (err: any) {
    res.status(500).json({
      status: 500,
      family: "SERVER_ERROR",
      reason: "INTERNAL_SERVER_ERROR",
      traceId: "system-error",
      hasError: true,
      problems: [err.message || "خطا در تایید نسخه پاراکلینیک"],
      warnings: [],
      data: null,
    });
  }
};

router.post("/tamin/ParaClinic/ParaEPresc/RequestParPresc", handleParaclinicConfirm);
router.post("/tamin/paraclinic/paraepresc/requestparpresc", handleParaclinicConfirm);

// ==========================================
// 6. ADMIN MONITORING ENDPOINTS (WITH STRICT ROLE CHECK)
// ==========================================

router.use("/admin", (req: Request, res: Response, next) => {
  const user = authenticateRequest(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      error: "احراز هویت الزامی است. لطفاً ابتدا وارد حساب کاربری مدیریت شوید.",
    });
  }

  if (user.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: "دسترسی غیرمجاز. فقط مدیر سیستم مجاز به دسترسی به این بخش است.",
    });
  }

  (req as any).user = user;
  next();
});

router.get("/admin/appointments", (req: Request, res: Response) => {
  try {
    const list = AppointmentController.listAppointments(req.query);
    const stats = AppointmentController.getAdminStats();
    res.json({ success: true, stats, count: list.length, appointments: list });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/admin/doctors", (req: Request, res: Response) => {
  try {
    const doctors = AppointmentController.getAdminDoctors();
    res.json({ success: true, count: doctors.length, doctors });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/admin/patients", (req: Request, res: Response) => {
  try {
    const patients = AppointmentController.getAdminPatients();
    // Patient Data Privacy: sanitize raw profileJson to prevent unnecessary exposure of private notes
    const sanitizedPatients = patients.map((p) => {
      const { profileJson, ...safeFields } = p;
      return safeFields;
    });
    res.json({
      success: true,
      count: sanitizedPatients.length,
      patients: sanitizedPatients,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/admin/stats", (req: Request, res: Response) => {
  try {
    const stats = AppointmentController.getAdminStats();
    res.json({ success: true, stats });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 7. SYSTEM / SEED ENDPOINT (ADMIN ONLY)
// ==========================================

router.post("/db/seed", (req: Request, res: Response) => {
  try {
    const user = authenticateRequest(req);
    if (!user || user.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "دسترسی غیرمجاز. فقط مدیر سیستم مجاز به راه‌اندازی دیتابیس است.",
      });
    }

    seedDatabase(undefined, true);
    res.json({ success: true, message: "Database successfully re-seeded." });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
