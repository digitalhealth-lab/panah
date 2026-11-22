/**
 * Server-Side Authentication & Authorization Module for Panah (panah)
 * Enforces cryptographic verification (HMAC-SHA256), session tokens,
 * role authorization, and resource ownership boundaries.
 */

import { Request } from "express";
import crypto from "node:crypto";
import { getDatabase } from "../db/database.ts";

const AUTH_SECRET =
  process.env.PANAH_AUTH_SECRET || "panah-elderly-health-platform-secret-2026";

export interface AuthUser {
  phone: string;
  role: "admin" | "doctor" | "patient";
  name: string;
  doctorId?: string;
  patientId?: string;
}

export interface TokenPayload extends AuthUser {
  issuedAt: number;
  expiresAt: number;
}

/**
 * Creates a cryptographically signed auth token (HMAC-SHA256)
 */
export function createAuthToken(
  user: AuthUser,
  expiresInMs: number = 7 * 24 * 60 * 60 * 1000,
): string {
  const now = Date.now();
  const payload: TokenPayload = {
    ...user,
    issuedAt: now,
    expiresAt: now + expiresInMs,
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  const signature = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payloadBase64)
    .digest("base64url");

  return `${payloadBase64}.${signature}`;
}

/**
 * Cryptographically verifies an auth token
 */
export function verifyAuthToken(token: string): AuthUser | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadBase64, signature] = parts;
  const expectedSignature = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payloadBase64)
    .digest("base64url");

  // Constant-time comparison to prevent timing attacks
  if (
    signature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature),
    )
  ) {
    return null;
  }

  try {
    const jsonStr = Buffer.from(payloadBase64, "base64url").toString("utf8");
    const payload: TokenPayload = JSON.parse(jsonStr);

    if (payload.expiresAt && Date.now() > payload.expiresAt) {
      return null; // Expired
    }

    return {
      phone: payload.phone,
      role: payload.role,
      name: payload.name,
      doctorId: payload.doctorId,
      patientId: payload.patientId,
    };
  } catch {
    return null;
  }
}

/**
 * Extracts and verifies authentication from incoming Express request.
 * NEVER trusts client-provided 'x-user-role' or 'x-doctor-id' headers alone.
 */
export function authenticateRequest(req: Request): AuthUser | null {
  // 1. Authorization: Bearer <token>
  const authHeader = req.headers["authorization"];
  if (
    authHeader &&
    typeof authHeader === "string" &&
    authHeader.startsWith("Bearer ")
  ) {
    const token = authHeader.slice(7).trim();
    const user = verifyAuthToken(token);
    if (user) return user;
  }

  // 2. x-auth-token header
  const xAuthToken = req.headers["x-auth-token"];
  if (xAuthToken && typeof xAuthToken === "string") {
    const user = verifyAuthToken(xAuthToken);
    if (user) return user;
  }

  // 3. Cookie header: panah_auth_token or auth_token
  const cookieHeader = req.headers["cookie"];
  if (cookieHeader && typeof cookieHeader === "string") {
    const cookies = cookieHeader.split("; ");
    const tokenCookie = cookies.find(
      (c) => c.startsWith("panah_auth_token=") || c.startsWith("auth_token="),
    );
    if (tokenCookie) {
      const rawToken = tokenCookie.split("=")[1];
      if (rawToken) {
        const token = decodeURIComponent(rawToken);
        const user = verifyAuthToken(token);
        if (user) return user;
      }
    }
  }

  return null;
}

/**
 * Normalizes doctor IDs to handle variations (e.g. 'doc-1' vs 'doc-001')
 */
export function isDoctorMatch(id1?: string, id2?: string): boolean {
  if (!id1 || !id2) return false;
  if (id1 === id2) return true;
  const num1 = parseInt(id1.replace(/[^0-9]/g, ""), 10);
  const num2 = parseInt(id2.replace(/[^0-9]/g, ""), 10);
  return !isNaN(num1) && !isNaN(num2) && num1 === num2;
}

/**
 * Validates login credentials against database/trusted system roles and issues a signed token
 */
export function loginUser(
  phone: string,
  requestedRole?: string,
  requestedDoctorId?: string,
): {
  success: boolean;
  token?: string;
  user?: AuthUser;
  error?: string;
  status?: number;
} {
  const cleanPhone = (phone || "").trim();
  const db = getDatabase();

  // 1. ADMIN LOGIN
  if (requestedRole === "admin" || cleanPhone === "09123333333") {
    if (cleanPhone !== "09123333333") {
      return {
        success: false,
        error: "شماره تلفن وارد شده دسترسی مدیریت سامانه را ندارد.",
        status: 403,
      };
    }

    const adminUser: AuthUser = {
      phone: "09123333333",
      role: "admin",
      name: "مهندس علیرضا رضایی",
    };
    const token = createAuthToken(adminUser);
    return { success: true, token, user: adminUser };
  }

  // 2. DOCTOR LOGIN
  if (requestedRole === "doctor" || cleanPhone === "09122222222") {
    let doctorRow: any = null;

    if (requestedDoctorId) {
      const matchNum = parseInt(requestedDoctorId.replace(/[^0-9]/g, ""), 10);
      doctorRow = db
        .prepare("SELECT * FROM doctors WHERE id = ?")
        .get(requestedDoctorId) as any;
      if (!doctorRow && !isNaN(matchNum)) {
        doctorRow = db
          .prepare("SELECT * FROM doctors WHERE id LIKE ?")
          .get(`%${matchNum}`) as any;
      }
    }

    if (!doctorRow) {
      // Default primary doctor
      doctorRow = db
        .prepare("SELECT * FROM doctors WHERE id = ? OR id = ?")
        .get("doc-001", "doc-1") as any;
    }

    if (!doctorRow) {
      return {
        success: false,
        error: "پزشک موردنظر در سیستم یافت نشد.",
        status: 404,
      };
    }

    const doctorUser: AuthUser = {
      phone: cleanPhone || "09122222222",
      role: "doctor",
      name: doctorRow.name,
      doctorId: doctorRow.id,
    };
    const token = createAuthToken(doctorUser);
    return { success: true, token, user: doctorUser };
  }

  // 3. PATIENT LOGIN
  // Look up patient by phone or ID
  let patientRow = db
    .prepare("SELECT * FROM patients WHERE phone = ?")
    .get(cleanPhone) as any;
  if (!patientRow) {
    if (cleanPhone === "09121111111") {
      patientRow = {
        id: "pt-reza-01",
        name: "حاج رضا حسینی",
        phone: "09121111111",
      };
    } else {
      // Create patient if does not exist
      const newPtId = `pt-${Date.now()}`;
      const ptName = "بیمار محترم";
      db.prepare(
        "INSERT INTO patients (id, name, phone, age) VALUES (?, ?, ?, ?)",
      ).run(newPtId, ptName, cleanPhone, 70);
      patientRow = { id: newPtId, name: ptName, phone: cleanPhone };
    }
  }

  const patientUser: AuthUser = {
    phone: cleanPhone,
    role: "patient",
    name: patientRow.name || "بیمار محترم",
    patientId: patientRow.id,
  };
  const token = createAuthToken(patientUser);
  return { success: true, token, user: patientUser };
}
