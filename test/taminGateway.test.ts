/**
 * Comprehensive Integration Test Suite for Tamin E-Prescription & Paraclinic Integration Layer
 *
 * Adheres strictly to official Social Security Organization (سازمان تأمین اجتماعی) specifications:
 * - E-Prescription API Specification (v2.1.0)
 * - Paraclinic & Prescription Confirmation Specification (v25.2)
 *
 * Verifies:
 * 1. OAuth 2.0 + PKCE token lifecycle (authorize, exchange with S256 verification, token refresh)
 * 2. Iranian National Code checksum validation & Patient Insurance Eligibility inquiry (deserve-info)
 * 3. SNOMED CT dosage forms, instructions catalogs, and paraclinic tariff catalog retrieval
 * 4. SendEpresc/v2 business validation rules (Section 17: national code check, future date rejection, empty items rejection, srvQty <= 0 rejection, duplicate detection)
 * 5. Official prescription registration, generation of head_EPRSC_ID (9149...) & trackingCode, and financial splits
 * 6. Prescription detail retrieval, edit lifecycle, and cancellation
 * 7. Paraclinic RequestList and confirmation (RequestParPresc) with 70% insurance share & 30% franchise
 * 8. SQLite Database Persistence (prescriptions, prescription_items, tamin_eprescriptions)
 */

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { EventEmitter } from "node:events";
import { createAuthToken } from "../server/api/auth.ts";
import { closeDatabase, getDatabase } from "../server/db/database.ts";
import { createApiMiddleware } from "../server/api/middleware.ts";
import { initializeDatabase } from "../server/db/schema.ts";
import {
  TaminGatewayService,
} from "../server/services/taminGatewayService.ts";

console.log("================================================================");
console.log(
  "  PANAH — TAMIN E-PRESC & PARACLINIC GATEWAY INTEGRATION TESTS  ",
);
console.log(
  "================================================================\n",
);

// Setup Isolated Temporary Database (Rule 8)
const LIVE_DB_PATH = path.resolve("server/data/panah.db");
const ISOLATED_DB_PATH = path.resolve(
  "server/data/test_tamin_gateway_isolated.db",
);

closeDatabase();
if (fs.existsSync(LIVE_DB_PATH)) {
  fs.copyFileSync(LIVE_DB_PATH, ISOLATED_DB_PATH);
}
process.env.panah_DB_PATH = ISOLATED_DB_PATH;

const isolatedDb = getDatabase();
initializeDatabase(isolatedDb);
const app = createApiMiddleware();

// Setup Doctor Token for Authorized Requests
const doctorToken = createAuthToken({
  phone: "09122222222",
  role: "doctor",
  name: "دکتر مریم رضایی",
  doctorId: "doc-001",
});

// Helper for simulated HTTP requests to Express router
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

async function main() {
  console.log("--- 1. OAUTH 2.0 + PKCE TOKEN LIFECYCLE ---");

  let authCode = "";
  const codeVerifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  await runTest("1.1 POST /api/tamin/oauth/authorize initiates PKCE flow", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/oauth/authorize",
      body: {
        client_id: "panah-web-client",
        code_challenge: codeChallenge,
        code_challenge_method: "S256",
        scope: "eprescription paraclinic",
        state: "test-state-123",
      },
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.family, "SUCCESSFUL");
    assert.strictEqual(res.body.hasError, false);
    assert.ok(res.body.traceId, "TraceId should exist");
    assert.ok(res.body.data.code, "Code must be generated");
    assert.strictEqual(res.body.data.state, "test-state-123");
    authCode = res.body.data.code;
  });

  let validRefreshToken = "";

  await runTest("1.2 POST /api/tamin/oauth/token exchanges code with valid PKCE verifier", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/oauth/token",
      body: {
        grant_type: "authorization_code",
        code: authCode,
        code_verifier: codeVerifier,
      },
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.hasError, false);
    assert.ok(res.body.data.access_token, "Access token required");
    assert.ok(res.body.data.refresh_token, "Refresh token required");
    assert.strictEqual(res.body.data.token_type, "Bearer");
    assert.strictEqual(res.body.data.expires_in, 3600);
    validRefreshToken = res.body.data.refresh_token;
  });

  await runTest("1.3 POST /api/tamin/oauth/token rejects invalid PKCE code verifier", async () => {
    // Generate fresh code
    const authRes = await testRequest({
      method: "POST",
      url: "/api/tamin/oauth/authorize",
      body: {
        code_challenge: codeChallenge,
        code_challenge_method: "S256",
      },
    });
    const freshCode = authRes.body.data.code;

    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/oauth/token",
      body: {
        grant_type: "authorization_code",
        code: freshCode,
        code_verifier: "WRONG_VERIFIER_STRING_1234567890",
      },
    });

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.hasError, true);
    assert.ok(res.body.problems.includes("کد اعتبارسنجی PKCE نامعتبر است"));
  });

  await runTest("1.4 POST /api/tamin/oauth/token refreshes token via refresh_token", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/oauth/token",
      body: {
        grant_type: "refresh_token",
        refresh_token: validRefreshToken,
      },
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.hasError, false);
    assert.ok(res.body.data.access_token, "New access token required");
  });

  console.log("\n--- 2. PATIENT ELIGIBILITY INQUIRY (استعلام استحقاق درمان) ---");

  await runTest("2.1 GET /api/tamin/patients/deserve-info returns verified insurance for valid National Code", async () => {
    // 0045678911 has valid checksum
    const res = await testRequest({
      method: "GET",
      url: "/api/tamin/patients/deserve-info/doc/10023456/doc-001/0045678911",
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.family, "SUCCESSFUL");
    assert.strictEqual(res.body.hasError, false);
    assert.strictEqual(res.body.data.nationalCode, "0045678911");
    assert.strictEqual(res.body.data.isDeserved, true);
    assert.ok(res.body.data.patienT_INSURANCETYPE, "Insurance type must exist");
    assert.strictEqual(res.body.data.patienT_INSURANCEDATE, "14061229");
    assert.strictEqual(res.body.data.siamId, "10023456");
  });

  await runTest("2.2 GET /api/tamin/patients/deserve-info rejects invalid National Code checksum", async () => {
    const res = await testRequest({
      method: "GET",
      url: "/api/tamin/patients/deserve-info/doc/10023456/doc-001/1111111111",
    });

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.family, "CLIENT_ERROR");
    assert.strictEqual(res.body.hasError, true);
    assert.ok(res.body.problems.includes("کد ملی بیمار معتبر نمی باشد"));
  });

  console.log("\n--- 3. SNOMED CT CATALOGS & PARACLINIC TARIFF CATALOG ---");

  await runTest("3.1 GET /api/tamin/ep/medication-instructions-by-dosage-form/v1/1 returns SNOMED catalogs", async () => {
    const res = await testRequest({
      method: "GET",
      url: "/api/tamin/ep/medication-instructions-by-dosage-form/v1/1",
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.hasError, false);
    assert.ok(Array.isArray(res.body.data.methodUsages), "methodUsages array required");
    assert.ok(Array.isArray(res.body.data.drugUsages), "drugUsages (doseCode) required");
    assert.ok(Array.isArray(res.body.data.drugInstructions), "drugInstructions required");
    assert.ok(Array.isArray(res.body.data.drugAmounts), "drugAmounts required");
    assert.ok(res.body.data.methodUsages.some((m: any) => m.snomedCode === "260548002"));
  });

  await runTest("3.2 GET /api/tamin/ep/catalogs returns ICD-10 and Paraclinic tariffs with 70% Tamin split", async () => {
    const res = await testRequest({
      method: "GET",
      url: "/api/tamin/ep/catalogs",
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.hasError, false);
    assert.ok(Array.isArray(res.body.data.icd10), "ICD-10 list required");
    assert.ok(Array.isArray(res.body.data.paraclinics), "Paraclinics list required");

    const cbc = res.body.data.paraclinics.find((p: any) => p.srvCode === "069742-500");
    assert.ok(cbc, "CBC test tariff must exist");
    assert.strictEqual(cbc.itemPrice, 950000);
    assert.strictEqual(cbc.insurancePrice, 665000, "70% insurance share for CBC");
    assert.strictEqual(cbc.patientAmount, 285000, "30% patient franchise for CBC");
  });

  console.log("\n--- 4. SENDEPRESC/V2 VALIDATION RULES (SECTION 17) ---");

  await runTest("4.1 Reject prescription with invalid patient national code", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/interface/epresc/SendEpresc/v2",
      body: {
        patient: { nationalCode: "9999999999" },
        prescDate: "14050823",
        docId: "doc-001",
        prescType: 1,
        noteDetailEprscs: [{ srvType: "01", srvCode: "drug-01", srvQty: 30 }],
      },
    });

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.hasError, true);
    assert.ok(res.body.problems.includes("کد ملی بیمار معتبر نمی باشد"));
  });

  await runTest("4.2 Reject prescription with future date", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/interface/epresc/SendEpresc/v2",
      body: {
        patient: { nationalCode: "0045678911" },
        prescDate: "14991229", // far future
        docId: "doc-001",
        prescType: 1,
        noteDetailEprscs: [{ srvType: "01", srvCode: "drug-01", srvQty: 30 }],
      },
    });

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.hasError, true);
    assert.ok(res.body.problems.includes("تاریخ نسخه نمی تواند از تاریخ روز بزرگتر باشد"));
  });

  await runTest("4.3 Reject prescription with empty items", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/interface/epresc/SendEpresc/v2",
      body: {
        patient: { nationalCode: "0045678911" },
        prescDate: "14050823",
        docId: "doc-001",
        prescType: 1,
        noteDetailEprscs: [],
      },
    });

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.hasError, true);
    assert.ok(res.body.problems.includes("نسخه باید حداقل دارای یک خدمت یا قلم دارویی باشد"));
  });

  await runTest("4.4 Reject prescription with item srvQty <= 0", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/interface/epresc/SendEpresc/v2",
      body: {
        patient: { nationalCode: "0045678911" },
        prescDate: "14050823",
        docId: "doc-001",
        prescType: 1,
        noteDetailEprscs: [
          { srvType: "01", srvCode: "drug-01", srvQty: 0 },
        ],
      },
    });

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.hasError, true);
    assert.ok(res.body.problems.includes("تعداد خدمت باید بزرگتر از صفر باشد"));
  });

  console.log("\n--- 5. SENDEPRESC/V2 SUCCESSFUL REGISTRATION & DUPLICATE CHECK ---");

  let createdHeadEprscId = "";
  let createdTrackingCode = "";

  await runTest("5.1 Successful SendEpresc/v2 returns head_EPRSC_ID (9149...), trackingCode (TM...), and saves to DB", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/interface/epresc/SendEpresc/v2",
      body: {
        patient: {
          nationalCode: "0045678911",
          mobileNo: "09123456789",
          name: "احمد",
          family: "رضایی",
        },
        prescDate: "14050823",
        docId: "doc-001",
        docNationalCode: "0012345678",
        docMobileNo: "09122222222",
        docMdid: "84912",
        siamId: "10023456",
        prescType: 1,
        terminology: "SNOMED",
        noteDetailEprscs: [
          {
            srvType: "01",
            srvCode: "drug-101",
            srvName: "قرص آملودیپین ۵",
            srvQty: 30,
            formCode: "01",
            drugAmntId: "303",
            drugInstId: "201",
            doseCode: "101",
            methodUsageId: "1",
            icd10Code: "I10",
            itemPrice: 450000,
            insurancePrice: 315000,
            patientAmount: 135000,
            comment: "مصرف روزانه صبح ناشتا",
          },
        ],
        diagnosis: "پرفشاری خون اولیه سالمند",
      },
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.family, "SUCCESSFUL");
    assert.strictEqual(res.body.hasError, false);
    assert.ok(res.body.data.head_EPRSC_ID.startsWith("9149"), "Header ID must start with 9149");
    assert.ok(res.body.data.trackingCode.startsWith("TM"), "Tracking code must start with TM");
    assert.strictEqual(res.body.data.totalRequestPrice, 13500000); // 450000 * 30
    assert.strictEqual(res.body.data.insuranceSharePrice, 9450000); // 315000 * 30 (70%)
    assert.strictEqual(res.body.data.patientAmount, 4050000); // 135000 * 30 (30%)
    assert.strictEqual(res.body.data.taminStatus, "REGISTERED");

    createdHeadEprscId = res.body.data.head_EPRSC_ID;
    createdTrackingCode = res.body.data.trackingCode;
  });

  await runTest("5.2 Duplicate prescription is rejected with authentic Persian message", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/interface/epresc/SendEpresc/v2",
      body: {
        patient: {
          nationalCode: "0045678911",
          mobileNo: "09123456789",
        },
        prescDate: "14050823",
        docId: "doc-001",
        prescType: 1,
        noteDetailEprscs: [
          {
            srvType: "01",
            srvCode: "drug-101",
            srvQty: 30,
          },
        ],
      },
    });

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.hasError, true);
    assert.ok(res.body.problems.includes("نسخه تکراری است"));
  });

  console.log("\n--- 6. PRESCRIPTION DETAIL, EDIT & CANCEL LIFECYCLE ---");

  await runTest("6.1 GET /api/tamin/interface/epresc/detail retrieves prescription and items", async () => {
    const res = await testRequest({
      method: "GET",
      url: `/api/tamin/interface/epresc/detail?head_EPRSC_ID=${createdHeadEprscId}`,
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.hasError, false);
    assert.strictEqual(res.body.data.head_EPRSC_ID, createdHeadEprscId);
    assert.strictEqual(res.body.data.trackingCode, createdTrackingCode);
    assert.strictEqual(res.body.data.items.length, 1);
    assert.strictEqual(res.body.data.items[0].srvCode, "drug-101");
  });

  await runTest("6.2 PUT /api/tamin/interface/epresc/edit/:headEprscId updates prescription to EDITED", async () => {
    const res = await testRequest({
      method: "PUT",
      url: `/api/tamin/interface/epresc/edit/${createdHeadEprscId}`,
      body: {
        noteDetailEprscs: [
          {
            srvType: "01",
            srvCode: "drug-101",
            srvQty: 60,
            itemPrice: 450000,
            insurancePrice: 315000,
            patientAmount: 135000,
          },
        ],
      },
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.taminStatus, "EDITED");
  });

  console.log("\n--- 7. PARACLINIC REQUEST & CONFIRMATION (v25.2) ---");

  let paraclinicHeadId = "";
  let paraclinicTracking = "";

  await runTest("7.1 Register Paraclinic Prescription (prescType 2: CBC & MRI)", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/interface/epresc/SendEpresc/v2",
      body: {
        patient: {
          nationalCode: "0045678911",
          name: "احمد",
          family: "رضایی",
        },
        prescDate: "14050823",
        docId: "doc-001",
        prescType: 2, // Paraclinic
        terminology: "SNOMED",
        noteDetailEprscs: [
          {
            srvType: "02",
            srvCode: "069742-500",
            srvName: "آزمایش CBC",
            srvQty: 1,
            itemPrice: 950000,
            insurancePrice: 665000,
            patientAmount: 285000,
          },
          {
            srvType: "06",
            srvCode: "030660-500",
            srvName: "ام‌آر‌آی مغز",
            srvQty: 1,
            itemPrice: 8500000,
            insurancePrice: 5950000,
            patientAmount: 2550000,
          },
        ],
      },
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.prescType, 2);
    assert.strictEqual(res.body.data.totalRequestPrice, 9450000); // 950000 + 8500000
    assert.strictEqual(res.body.data.insuranceSharePrice, 6615000); // 665000 + 5950000 (70%)
    assert.strictEqual(res.body.data.patientAmount, 2835000); // 285000 + 2550000 (30%)

    paraclinicHeadId = res.body.data.head_EPRSC_ID;
    paraclinicTracking = res.body.data.trackingCode;
  });

  await runTest("7.2 POST /api/tamin/ParaClinic/ParaEPresc/RequestList queries paraclinic prescriptions", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/ParaClinic/ParaEPresc/RequestList",
      body: {
        trackingCode: paraclinicTracking,
      },
    });

    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.body.data), "Data should be an array of prescriptions");
    assert.strictEqual(res.body.data.length, 1);
    assert.strictEqual(res.body.data[0].items.length, 2);
    assert.strictEqual(res.body.data[0].IS_PRICE, 6615000);
    assert.strictEqual(res.body.data[0].patienT_AMOUNT, 2835000);
  });

  await runTest("7.3 POST /api/tamin/ParaClinic/ParaEPresc/RequestParPresc confirms paraclinic prescription with register_ID", async () => {
    const res = await testRequest({
      method: "POST",
      url: "/api/tamin/ParaClinic/ParaEPresc/RequestParPresc",
      body: {
        head_EPRSC_ID: paraclinicHeadId,
        trackingCode: paraclinicTracking,
      },
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.hasError, false);
    assert.ok(res.body.data.registeR_ID.startsWith("REG"), "register_ID must start with REG");
    assert.strictEqual(res.body.data.status, "CONFIRMED");
  });

  await runTest("7.4 Confirmed paraclinic prescription cannot be edited or deleted", async () => {
    const editRes = await testRequest({
      method: "PUT",
      url: `/api/tamin/interface/epresc/edit/${paraclinicHeadId}`,
      body: {},
    });
    assert.strictEqual(editRes.status, 400);
    assert.ok(editRes.body.problems.some((p: string) => p.includes("تایید یا مصرف شده")));

    const delRes = await testRequest({
      method: "DELETE",
      url: `/api/tamin/interface/epresc/delete/${paraclinicHeadId}`,
    });
    assert.strictEqual(delRes.status, 400);
    assert.ok(delRes.body.problems.some((p: string) => p.includes("امکان ابطال آن وجود ندارد")));
  });

  console.log("\n--- 8. SQLITE DATABASE PERSISTENCE VERIFICATION ---");

  await runTest("8.1 Verify exact data in SQLite prescriptions table", async () => {
    const row = isolatedDb
      .prepare("SELECT * FROM prescriptions WHERE head_eprsc_id = ?")
      .get(createdHeadEprscId) as any;

    assert.ok(row, "Prescription must exist in prescriptions table");
    assert.strictEqual(row.head_eprsc_id, createdHeadEprscId);
    assert.strictEqual(row.tracking_code, createdTrackingCode);
    assert.strictEqual(row.patient_national_code, "0045678911");
    assert.strictEqual(row.terminology, "SNOMED");
    assert.strictEqual(row.tamin_status, "EDITED");
    assert.ok(row.raw_tamin_envelope, "raw_tamin_envelope must be stored");
  });

  await runTest("8.2 Verify prescription_items table contains Tamin & SNOMED fields", async () => {
    const items = isolatedDb
      .prepare(`
        SELECT pi.* FROM prescription_items pi
        JOIN prescriptions p ON pi.prescriptionId = p.id
        WHERE p.head_eprsc_id = ?
      `)
      .all(createdHeadEprscId) as any[];

    assert.ok(items.length >= 1, "Prescription items must exist");
    assert.strictEqual(items[0].srvType, "01");
    assert.strictEqual(items[0].srvCode, "drug-101");
  });

  await runTest("8.3 Verify tamin_eprescriptions audit table reflects authentic Tamin metadata", async () => {
    const taminRow = isolatedDb
      .prepare("SELECT * FROM tamin_eprescriptions WHERE head_eprsc_id = ?")
      .get(paraclinicHeadId) as any;

    assert.ok(taminRow, "Paraclinic prescription must exist in tamin_eprescriptions");
    assert.strictEqual(taminRow.presc_type_id, 2);
    assert.strictEqual(taminRow.tamin_status, "CONFIRMED");
    assert.strictEqual(taminRow.insurance_share_price, 6615000);
    assert.strictEqual(taminRow.patient_amount, 2835000);
  });

  console.log("\n================================================================");
  console.log(`  TEST RESULTS: ${passedTests} PASSED, ${failedTests} FAILED`);
  console.log("================================================================\n");

  closeDatabase();
  if (fs.existsSync(ISOLATED_DB_PATH)) {
    try {
      fs.unlinkSync(ISOLATED_DB_PATH);
    } catch {}
  }

  if (failedTests > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Test runner encountered fatal error:", err);
  process.exit(1);
});
