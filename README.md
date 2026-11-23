# سامانه پزشکی از راه دور پناه (Panah Telemedicine Platform)

> **مستندات فنی-آکادمیک — هدف خاص دوم پروپوزال انفورماتیک پزشکی**
>
> طراحی و پیاده‌سازی سامانه پزشکی از راه دور برای مشاوره و تبعیت دارویی سالمندان

---

## فهرست مطالب

1. [معماری کلان سامانه و پشته فناوری](#-۱-معماری-کلان-سامانه-و-پشته-فناوری)
2. [مراحل طراحی رابط کاربری و تجربه کاربری ویژه سالمندان](#-۲-مراحل-طراحی-رابط-کاربری-و-تجربه-کاربری-ویژه-سالمندان)
3. [تشریح فنی ماژول‌های اصلی سامانه](#-۳-تشریح-فنی-ماژول‌های-اصلی-سامانه)
4. [امنیت، یکپارچگی داده‌ها و تضمین کیفیت](#-۴-امنیت-یکپارچگی-داده‌ها-و-تضمین-کیفیت)

---

## 🏗 ۱. معماری کلان سامانه و پشته فناوری

### ۱.۱ نمای کلی معماری

سامانه پناه بر اساس معماری **Full-Stack Single-Page Application (SPA)** طراحی شده است. یک Vite Plugin سفارشی به نام `panahApiPlugin` در فایل `vite.config.ts` تعریف شده که Express middleware را مستقیماً درون سرور توسعه Vite mount می‌کند. این معماری امکان کار یکپارچه Frontend و Backend را در یک process فراهم می‌آورد. در production نیز همین middleware از طریق `server/index.ts` اجرا می‌شود.

```
┌───────────────────────────────────────────────────────────────────┐
│                    Browser (React 19 SPA)                         │
│  ┌────────────┐  ┌──────────────┐  ┌────────────────────────┐   │
│  │  Patient   │  │    Doctor    │  │        Admin           │   │
│  │   Panel    │  │    Panel     │  │        Panel           │   │
│  └────────────┘  └──────────────┘  └────────────────────────┘   │
│        │                │                     │                   │
│        └────────────────┴──────── api object ──┘                  │
│                       (src/services/apiClient.ts)                 │
└───────────────────────────────┬───────────────────────────────────┘
                                │  Bearer Token / Cookie
                                ▼
┌───────────────────────────────────────────────────────────────────┐
│          Vite + Express Middleware (panahApiPlugin)                │
│       /panah/api  ←→  /api  (server/api/middleware.ts)           │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │               Express Router (server/api/router.ts)         │  │
│  │  Auth ─ Appointments ─ Doctors ─ Prescriptions ─ Tamin    │  │
│  └────────────────────────────────────────────────────────────┘  │
│                        │                                          │
│  ┌─────────────────────▼──────────────────────────────────────┐  │
│  │   AppointmentController (server/api/controller.ts)          │  │
│  │   TaminGatewayService  (server/services/tamin*.ts)          │  │
│  └─────────────────────┬──────────────────────────────────────┘  │
│                        │                                          │
│  ┌─────────────────────▼──────────────────────────────────────┐  │
│  │   Node.js native SQLite  (node:sqlite DatabaseSync)         │  │
│  │   server/data/panah.db  — WAL mode — Foreign Keys ON        │  │
│  └────────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────┘
```

---

### ۱.۲ لایه Frontend — پشته فناوری دقیق

| فناوری | نسخه | نقش |
|---|---|---|
| **React** | `^19.0.1` | کتابخانه اصلی UI، Concurrent Mode |
| **Vite** | `^8.3.0` | Build tool، HMR، پلاگین سفارشی API |
| **TypeScript** | `^7.0.2` | Type safety در تمام لایه‌های سرور |
| **react-router-dom** | `^7.18.4` | مسیریابی SPA، lazy loading |
| **Tailwind CSS** | `^4.3.3` | Utility-first CSS، RTL-first design |
| **@tailwindcss/vite** | `^4.3.3` | ادغام مستقیم Tailwind با Vite pipeline |
| **lucide-react** | `^0.546.0` | آیکون‌های SVG (Pill, Calendar, Bell, …) |
| **motion** | `^12.23.24` | انیمیشن‌های UI (fade-in, zoom-in-95) |
| **@google/genai** | `^2.4.0` | Gemini AI API integration |
| **dotenv** | `^17.2.3` | مدیریت متغیرهای محیطی |

#### فونت‌شناسی فارسی

فونت‌های `IRANSansXFaNum` (در ۱۱ وزن از Thin تا ExtraBlack، فرمت‌های TTF و WOFF2) و `Rokh` (در ۱۴ وزن) مستقیماً در `src/fonts/` ذخیره شده و در `tailwind.config.js` به عنوان `font-sans`، `font-iransans`، و `font-rokh` تعریف شده‌اند. این موضوع رندر کامل اعداد فارسی (`FaNum`) را در تمام محاسبات بیمه‌ای و برنامه دارویی تضمین می‌کند.

#### Jalali/Shamsi Calendar

کتابخانه تبدیل تقویم جلالی در `src/utils/jalaliDate.ts` به صورت کامل بدون وابستگی خارجی پیاده‌سازی شده است. توابع اصلی:

- `gregorianToJalali(gy, gm, gd)` → `[jy, jm, jd]` — الگوریتم نجومی
- `jalaliToGregorian(jy, jm, jd)` → `[gy, gm, gd]`
- `formatPersianDate(dateInput, format)` — خروجی: `'شنبه ۲۴ مهر ۱۴۰۵'`
- `getPersianWeekdayIndex(date)` — شنبه=0 تا جمعه=6
- `isJalaliLeapYear(jy)` — بر اساس جدول breaks رسمی
- `getDaysInJalaliMonth(jy, jm)` — محاسبه دقیق ماه‌های ۳۱ و ۳۰ روزه
- `isTimeIntervalOverlap(start1, end1, start2, end2)` — جلوگیری از تداخل نوبت
- `isDateInPast(isoDateStr, timeStr?)` — بررسی تاریخ گذشته
- `toFaDigits(val)` — تبدیل اعداد انگلیسی به فارسی

#### RTL Architecture

تمام صفحات با `dir="rtl"` اجرا می‌شوند. کلاس `font-rokh` و `text-slate-900` به عنوان default فونت RTL در layout‌ها اعمال شده‌اند. ترتیب Flexbox و Grid به صورت RTL پیش‌فرض است.

---

### ۱.۳ لایه Backend و API

| فناوری | نقش |
|---|---|
| **Node.js** (ESModule type) | Runtime اصلی سرور |
| **Express `^4.21.2`** | HTTP Router، Middleware |
| **tsx `^4.21.0`** | اجرای TypeScript بدون compile step |
| **node:sqlite DatabaseSync** | کلاینت نیتیو SQLite (Node.js ≥22) |
| **node:crypto** | HMAC-SHA256 برای احراز هویت |

#### مسیرهای API (Base: `/panah/api` یا `/api`)

```
POST   /auth/login                                    — ورود و صدور توکن
GET    /auth/me                                       — اطلاعات کاربر جاری

GET    /appointments                                  — لیست نوبت‌ها (scoped)
GET    /appointments/:id                              — جزئیات یک نوبت
POST   /appointments                                  — ثبت نوبت جدید
PATCH  /appointments/:id                              — ویرایش/جابه‌جایی نوبت
DELETE /appointments/:id                              — لغو نوبت

GET    /doctors                                       — فهرست عمومی پزشکان
GET    /doctors/:id                                   — پروفایل پزشک
GET    /doctors/:id/schedule                          — برنامه هفتگی پزشک
PUT    /doctors/:id/schedule                          — ثبت برنامه هفتگی (doctor/admin)
GET    /doctors/:id/visit-types                       — انواع ویزیت پزشک
PUT    /doctors/:id/visit-types                       — ثبت انواع ویزیت (doctor/admin)
GET    /doctors/:id/available-slots                   — اسلات‌های آزاد
POST   /doctors/:id/available-slots                   — افزودن/تولید اسلات (doctor/admin)
DELETE /available-slots/:id                           — حذف اسلات

GET    /doctors/:id/blocked-periods                   — دوره‌های مسدود
POST   /doctors/:id/blocked-periods                   — افزودن دوره مسدود (doctor/admin)
DELETE /blocked-periods/:id                           — حذف دوره مسدود

GET    /doctor/patients                               — بیماران پزشک
GET    /doctor/prescriptions                          — نسخه‌های پزشک
GET    /patient/prescriptions                         — نسخه‌های بیمار
GET    /prescriptions                                 — نسخه‌ها (admin)
POST   /doctor/prescriptions                          — صدور نسخه الکترونیک
GET    /doctor/pharmacopoeia                          — جستجوی دارونامه رسمی ایران

POST   /tamin/oauth/authorize                         — PKCE: درخواست Authorization Code
POST   /tamin/oauth/token                             — PKCE: تبادل Code → Access Token
GET    /tamin/patients/deserve-info/:...              — استعلام استحقاق درمان (checksum ملی)
GET    /tamin/ep/medication-instructions-by-dosage-form/v1/:formCode — کاتالوگ SNOMED CT
GET    /tamin/ep/catalogs                             — ICD-10 + تعرفه پاراکلینیک
GET    /tamin/ep/ws-services                          — خدمات وب‌سرویس پایه
POST   /tamin/interface/epresc/SendEpresc/v2          — ارسال نسخه الکترونیک (v2.1.0)
GET    /tamin/interface/epresc/detail                 — جزئیات نسخه (head_EPRSC_ID/trackingCode)
PUT    /tamin/interface/epresc/edit/:headEprscId      — ویرایش نسخه
DELETE /tamin/interface/epresc/delete/:headEprscId    — ابطال نسخه
POST   /tamin/ParaClinic/ParaEPresc/RequestList       — استعلام نسخ پاراکلینیک (v25.2)
POST   /tamin/ParaClinic/ParaEPresc/RequestParPresc   — تایید نسخه پاراکلینیک (v25.2)

GET    /admin/appointments                            — مانیتورینگ کل نوبت‌ها (admin only)
GET    /admin/doctors                                 — مدیریت پزشکان (admin only)
GET    /admin/patients                                — مدیریت بیماران (admin only)
GET    /admin/stats                                   — آمار کلی سامانه (admin only)
POST   /db/seed                                       — راه‌اندازی مجدد دیتابیس (admin only)
```

---

### ۱.۴ لایه پایگاه داده

**موتور:** Node.js native `node:sqlite` (`DatabaseSync`) — پرونده `server/data/panah.db`

**تنظیمات عملکردی و یکپارچگی:**
```sql
PRAGMA journal_mode = WAL;        -- تبادل همزمان خواندن/نوشتن
PRAGMA foreign_keys = ON;         -- اجبار کلیدهای خارجی
PRAGMA busy_timeout = 5000;       -- تحمل قفل (ms)
```

#### جداول پایگاه داده (۱۱ جدول)

| # | نام جدول | توضیح | شاخص‌های اصلی |
|---|---|---|---|
| 1 | `doctors` | پروفایل پزشکان، کد نظام پزشکی، امتیاز | `PRIMARY KEY id` |
| 2 | `patients` | پروفایل بیماران سالمند، شماره ملی | `PRIMARY KEY id` |
| 3 | `appointments` | نوبت‌های مشاوره | `idx_appointments_doctor_date`, `idx_appointments_patient`, `idx_appointments_status` |
| 4 | `weekly_schedules` | برنامه هفتگی پزشک (شنبه=0 تا جمعه=6) | `UNIQUE(doctorId, dayOfWeek)` |
| 5 | `visit_type_configs` | انواع ویزیت (video, phone, text, in_person, vip) | `UNIQUE(doctorId, visitType)` |
| 6 | `available_slots` | اسلات‌های آزاد/رزرو/مسدود | `idx_slots_doctor_date` |
| 7 | `blocked_periods` | تعطیلات، مرخصی، اسلات مسدود | `idx_blocked_doctor_date` |
| 8 | `appointment_history` | تاریخچه کامل تغییرات نوبت | `idx_history_appointment` |
| 9 | `prescriptions` | نسخه‌های الکترونیک، کد SNOMED، وضعیت تأمین | `idx_prescriptions_tracking`, `idx_prescriptions_head_eprsc` |
| 10 | `prescription_items` | اقلام نسخه، کد SNOMED CT، تعرفه | `idx_prescription_items_code` |
| 11 | `tamin_eprescriptions` | رکورد رسمی تأمین اجتماعی (`head_eprsc_id`, `tracking_code`) | `idx_tamin_epresc_tracking`, `idx_tamin_epresc_patient` |

#### طرح‌واره جدول `appointments`

```sql
CREATE TABLE IF NOT EXISTS appointments (
  id               TEXT PRIMARY KEY,
  doctorId         TEXT NOT NULL,
  patientId        TEXT NOT NULL,
  patientName      TEXT NOT NULL,
  patientPhone     TEXT,
  patientAge       INTEGER,
  doctorName       TEXT,
  doctorSpecialty  TEXT,
  appointmentDate  TEXT NOT NULL,          -- YYYY-MM-DD
  dateFormatted    TEXT,                   -- e.g. شنبه ۲۴ مهر ۱۴۰۵
  startTime        TEXT NOT NULL,          -- HH:mm
  endTime          TEXT NOT NULL,          -- HH:mm
  visitType        TEXT NOT NULL,          -- video | phone | text | in_person | vip
  typeTitle        TEXT,
  status           TEXT NOT NULL,          -- pending_confirmation | confirmed | in_waiting |
                                           -- in_progress | completed | cancelled | no_show
  price            INTEGER DEFAULT 0,
  reason           TEXT,
  meetingLink      TEXT,
  cancellationReason TEXT,
  cancelledAt      TEXT,
  rescheduledFrom  TEXT,                   -- JSON of previous timing
  notes            TEXT,
  createdAt        TEXT DEFAULT (datetime('now')),
  updatedAt        TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (doctorId)  REFERENCES doctors  (id) ON DELETE CASCADE,
  FOREIGN KEY (patientId) REFERENCES patients (id) ON DELETE CASCADE
);
```

#### طرح‌واره جدول `prescriptions` (شامل فیلدهای تأمین اجتماعی)

```sql
CREATE TABLE IF NOT EXISTS prescriptions (
  id                     TEXT PRIMARY KEY,
  trackingCode           TEXT UNIQUE NOT NULL,
  doctorId               TEXT NOT NULL,
  patientId              TEXT NOT NULL,
  appointmentId          TEXT,
  patientName            TEXT NOT NULL,
  patientNationalId      TEXT,
  diagnosis              TEXT,
  itemsJson              TEXT NOT NULL,
  notes                  TEXT,
  status                 TEXT DEFAULT 'submitted',
  head_eprsc_id          TEXT,            -- شناسه سرنسخه (91490...)
  tracking_code          TEXT,            -- کد رهگیری (TM...)
  presc_type_id          INTEGER DEFAULT 1,  -- 1=دارو, 2=پاراکلینیک
  terminology            TEXT DEFAULT 'SNOMED',
  patient_national_code  TEXT,
  doc_mdid               TEXT,
  siam_id                TEXT,
  total_request_price    INTEGER DEFAULT 0,
  insurance_share_price  INTEGER DEFAULT 0,  -- 70% سهم تأمین اجتماعی
  patient_amount         INTEGER DEFAULT 0,  -- 30% فرانشیز بیمار
  tamin_status           TEXT DEFAULT 'REGISTERED', -- REGISTERED|EDITED|CONFIRMED
  raw_tamin_envelope     TEXT,            -- Envelope رسمی JSON ذخیره‌سازی
  createdAt              TEXT DEFAULT (datetime('now')),
  updatedAt              TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (doctorId)  REFERENCES doctors  (id) ON DELETE CASCADE,
  FOREIGN KEY (patientId) REFERENCES patients (id) ON DELETE CASCADE
);
```

#### Migrations

تابع `migratePrescriptionColumns()` در `server/db/schema.ts` با استفاده از `PRAGMA table_info(prescriptions)` وجود هر ستون را بررسی و در صورت نبود با `ALTER TABLE ADD COLUMN` اضافه می‌کند — سازگاری با پایگاه داده‌های موجود بدون از دست رفتن داده تضمین می‌شود.

---

### ۱.۵ استقرار و CI/CD Pipeline

**GitHub Actions Workflow** (`.github/workflows/deploy.yml`):

```yaml
trigger: push to main OR workflow_dispatch
runner: ubuntu-latest
Node.js: 22  (با کش npm)
مراحل:
  1. checkout  (actions/checkout@v4)
  2. setup-node (node-version: 22, cache: 'npm')
  3. npm ci --legacy-peer-deps
  4. npm run build         → vite build (base: /panah/)
  5. cp dist/index.html dist/404.html   (SPA fallback)
  6. configure-pages       (actions/configure-pages@v5)
  7. upload-pages-artifact (path: ./dist)
  8. deploy-pages          (actions/deploy-pages@v4)
permissions: contents:read, pages:write, id-token:write
```

**اسکریپت‌های `package.json`:**

| دستور | عملکرد |
|---|---|
| `npm run dev` | `vite --port=3000 --host=0.0.0.0` |
| `npm run build` | `vite build` + کپی `404.html` |
| `npm run serve:api` | `tsx server/index.ts` (production API) |
| `npm run db:seed` | مقداردهی اولیه دیتابیس با `seedDatabase()` |
| `npm run test` | اجرای ۱۰ مجموعه آزمون `tsx test/*.test.ts` |
| `npm run lint` | `tsc --noEmit` |

**بهینه‌سازی دارایی‌های استاتیک:**

- فونت‌های IRANSansXFaNum با هش محتوا نامگذاری می‌شوند (e.g. `IRANSansXFaNum-Regular-qzWB5mNz.ttf`) — کش بلندمدت مرورگر
- CSS و JS به فایل‌های هش‌دار (`index-Z9E7vWur.css`، `index-Dz4eujBD.js`) تبدیل می‌شوند
- Base path: `/panah/` — سازگاری با GitHub Pages subpath

---

## 🎨 ۲. مراحل طراحی رابط کاربری و تجربه کاربری ویژه سالمندان

### ۲.۱ چرخه طراحی گام‌به‌گام

```
 ┌──────────────────────────────────────────────────────────────────┐
 │  1. استخراج نیازمندی‌ها از ادبیات طب سالمندی و مشاوره پزشکی      │
 │     ↓                                                             │
 │  2. طراحی wireframe کم‌وفاداری (Low-fidelity)                    │
 │     ↓                                                             │
 │  3. طراحی پروتوتایپ با وفاداری بالا (High-fidelity Prototype)   │
 │     ↓                                                             │
 │  4. بازبینی تخصصی توسط متخصصان (Expert Review)                  │
 │     ↓                                                             │
 │  5. پیاده‌سازی RTL ریسپانسیو (Responsive RTL Implementation)     │
 └──────────────────────────────────────────────────────────────────┘
```

**گام ۱ — استخراج نیازمندی‌ها:**  
بر اساس ادبیات پزشکی و رهنمودهای WCAG 2.1 برای کاربران سالخورده، چالش‌های اصلی شناسایی شد: کاهش حدت بینایی، لرزش دست، ضعف حافظه کوتاه‌مدت، و آشنا نبودن با رابط‌های دیجیتال. این موارد مستقیماً در طراحی کامپوننت‌ها اثر گذاشته‌اند.

**گام ۲ — Low-fidelity Wireframing:**  
جریان‌های اصلی (ورود، رزرو نوبت، تأیید مصرف دارو) با جعبه‌های ساده طراحی و با کارشناسان پرستاری و پزشکی بازبینی شد. اولویت: کاهش تعداد مراحل به حداقل.

**گام ۳ — High-fidelity Prototyping:**  
پروتوتایپ با Tailwind CSS واقعی ساخته شد تا بازخورد دقیق روی اندازه متن، رنگ و فاصله‌بندی گرفته شود. پالت رنگی `emerald/teal/slate` بر اساس تضاد رنگی کافی برای بینایی ضعیف انتخاب شد.

**گام ۴ — بازبینی تخصصی:**  
رابط کاربری توسط پزشکان و پرسنل بالینی آزمون شد. بزرگ‌ترین بازخورد: دکمه‌های تأیید دارو باید بزرگ‌تر باشند (نهایتاً `h-14 sm:h-16`) و متن دستور مصرف باید بولد و خوانا باشد.

**گام ۵ — Responsive RTL Implementation:**  
پیاده‌سازی با `dir="rtl"` در سطح HTML و Tailwind RTL utilities انجام شد. Grid‌ها با `grid-cols-1 md:grid-cols-2` برای تلفن همراه و تبلت بهینه‌شده‌اند.

---

### ۲.۲ ابزارهای دسترسی‌پذیری و کاهش بار شناختی

#### ویجت تنظیم اندازه قلم (`AccessibilityWidget.jsx`)

```jsx
// STORAGE_KEY = 'user_font_scale'
const FONT_SCALES = [
  { id: 'normal',      sizePx: '16px', percentage: '100%',   sample: 'A'   },
  { id: 'large',       sizePx: '18px', percentage: '112.5%', sample: 'A+'  },
  { id: 'extra-large', sizePx: '20px', percentage: '125%',   sample: 'A++' },
];
// اعمال روی document.documentElement.style.fontSize
// ذخیره در localStorage با کلید 'user_font_scale'
// بازیابی خودکار در mount
```

ویجت در گوشه چپ-پایین صفحه با `fixed bottom-6 left-6 z-50` قرار دارد و با `role="dialog"` و `aria-label` برای خوانندگان صفحه قابل استفاده است. دکمه‌های سه حالت عادی/بزرگ/خیلی‌بزرگ با `role="radio"` و `aria-checked` علامت‌گذاری شده‌اند. کلید Escape پنجره را می‌بندد.

#### پالت رنگی با تضاد بالا

```js
// tailwind.config.js
primary: {
  50:  '#f0fdfa',  // پس‌زمینه‌های ملایم
  100: '#ccfbf1',  // badge‌های وضعیت
  500: '#14b8a6',  // تأمین اجتماعی (Tamin theme)
  600: '#0d9488',  // دکمه‌های اصلی
  700: '#0f766e',  // hover states
  800: '#115e59',  // متن روی پس‌زمینه سفید
  900: '#134e4a',  // عناوین اصلی
}
```
نسبت تضاد رنگی `emerald-900` روی `white`: بالاتر از ۷:۱ (سطح AAA از WCAG 2.1).

#### اهداف لمسی بزرگ (Large Touch Targets)

دکمه‌های اصلی صفحه دارویی برای سالمندان:

```jsx
// دکمه "مصرف کردم" — ارتفاع 56-64 پیکسل
<button className="h-14 sm:h-16 bg-emerald-500 ... rounded-2xl text-base sm:text-lg font-black">
  <CheckCircle className="w-6 h-6 shrink-0" />
  مصرف کردم
</button>
```

هدف: حداقل ۴۴×۴۴ پیکسل (توصیه Apple HIG) — در سامانه پناه ۵۶×کامل‌عرض اجرا شده.

#### منطق ضد خستگی هشدار (Anti-Alert-Fatigue)

داروها در سه وعده `صبح` / `ظهر` / `شب` گروه‌بندی شده‌اند. نشان `یادآور پیامکی فعال` با `animate-pulse` فقط برای داروهایی که `smsReminder: true` هستند نشان داده می‌شود. دکمه undo برای جلوگیری از تأیید تصادفی:

```jsx
// در صورت تأیید اشتباه:
<button onClick={() => handleStatusChange(med.id, 'pending')}>
  <RotateCcw /> تغییر
</button>
```

وضعیت‌های بصری سه‌گانه: `taken` (سبز) / `pending` (خنثی) / `missed` (کهربایی) با رنگ‌بندی متمایز و آیکون‌های بصری.

#### نوار پیشرفت تبعیت دارویی

```jsx
const progressPercent = Math.round((takenCount / totalCount) * 100);
// نوار متحرک با CSS transition:
<div style={{ width: `${progressPercent}%` }}
     className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-500" />
```

---

## 🔧 ۳. تشریح فنی ماژول‌های اصلی سامانه

### ماژول ۱: پنل بیمار (`/patient/*`)

#### مسیرهای Frontend

| مسیر | کامپوننت | توضیح |
|---|---|---|
| `/patient/dashboard` | `app/patient/dashboard/page.jsx` | داشبورد اصلی، نوبت فعال، یادآور دارو |
| `/patient/appointments` | `app/patient/appointments/page.jsx` | نوبت‌های من |
| `/patient/medications` | `app/patient/medications/page.jsx` | برنامه دارویی و نسخه‌ها |
| `/patient/records` | `app/patient/records/page.jsx` | پرونده پزشکی |
| `/patient/settings` | `app/patient/settings/page.jsx` | تنظیمات حساب |

#### داشبورد بیمار (`PatientDashboard`)

```
┌─────────────────────────────────────────────────────┐
│  Hero Banner (emerald-800 → teal-800 gradient)       │
│  خوش آمدید، {patientName} عزیز                      │
│  [رزرو مشاوره آنلاین]                                │
├─────────────────────────────────────────────────────┤
│  نوبت مشاوره تصویری فعال شما                        │
│  PatientAppointmentCard (با لینک Jitsi/Google Meet) │
├─────────────────────────────────────────────────────┤
│  یادآور مصرف داروهای امروز                          │
│  ┌─────────────────┐  ┌─────────────────────────┐  │
│  │ متفورمین ۵۰۰    │  │ لوزارتان ۲۵             │  │
│  │ ✓ مصرف شد       │  │ یادآوری ساعت ۲۰:۰۰     │  │
│  └─────────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

داده نوبت‌ها از `AppointmentService.fetchAppointments('all')` با رویداد `APPOINTMENTS_UPDATED_EVENT` به‌روز می‌شوند.

#### صفحه دارویی (`PatientMedicationsPage`)

**endpoint‌های backend:**
```
GET /patient/prescriptions?doctorId=&appointmentId=
```

**ساختار داده دارو (محلی + نسخه):**

```ts
interface Medication {
  id: string;
  name: string;              // 'پنتوپرازول ۴۰ میلی‌گرم'
  instruction: string;       // 'نیم ساعت پیش از صبحانه ناشتا'
  time: string;              // '۰۸:۰۰'
  period: 'صبح' | 'ظهر' | 'شب';
  smsReminder: boolean;
  status: 'pending' | 'taken' | 'missed';
  doctorName: string;
  category: string;          // 'کنترل اسید معده'
}
```

داروهای نمونه پیش‌فرض (۶ قلم): پنتوپرازول، لووتیروکسین، متفورمین، آسپرین، لوزارتان، آتورواستاتین.

**نمایش نسخه تأمین اجتماعی:**

وقتی `?doctorId=X&appointmentId=Y` در URL حاضر است، نسخه رسمی با موارد زیر نمایش داده می‌شود:
- `tracking_code` / `head_eprsc_id` به عنوان شناسه‌های رسمی
- پوشش بیمه ۷۰٪ (`insurance_share_price`) و فرانشیز ۳۰٪ (`patient_amount`)
- تشخیص پزشک (`diagnosis`)
- گرید داروهای تجویزشده با جزئیات دوز، فرکانس و زمان مصرف

---

### ماژول ۲: پنل پزشک (`/doctor/*`)

#### مسیرهای Frontend

| مسیر | کامپوننت | توضیح |
|---|---|---|
| `/doctor/dashboard` | `app/doctor/dashboard/page.jsx` | داشبورد بالینی |
| `/doctor/appointments` | `app/doctor/appointments/page.jsx` | مدیریت نوبت‌ها و تقویم |
| `/doctor/patients` | `app/doctor/patients/page.jsx` | بیماران و پرونده‌ها |
| `/doctor/prescriptions` | `app/doctor/prescriptions/page.jsx` | نسخه‌نویسی الکترونیک |
| `/doctor/consultations` | `app/doctor/consultations/page.jsx` | مشاوره‌های متنی |
| `/doctor/services` | `app/doctor/services/page.jsx` | تعرفه‌گذاری خدمات |
| `/doctor/financials` | `app/doctor/financials/page.jsx` | گزارش مالی |
| `/doctor/reviews` | `app/doctor/reviews/page.jsx` | نظرات بیماران |
| `/doctor/settings` | `app/doctor/settings/page.jsx` | تنظیمات پروفایل |

#### صفحه مدیریت نوبت‌ها (`DoctorAppointmentsPage`)

سه تب اصلی:
1. **نوبت‌ها** (`AppointmentsListTab`) — لیست با فیلتر وضعیت، تاریخ، نوع ویزیت
2. **برنامه‌ریزی** (`DoctorScheduleTab`) — تنظیم برنامه هفتگی
3. **تقویم** (`AppointmentsCalendarTab`) — نمای تقویمی

Modal‌های تخصصی:
- `AppointmentDetailModal` — جزئیات کامل نوبت
- `RescheduleModal` — جابه‌جایی نوبت (با بررسی conflict)
- `CancelAppointmentModal` — لغو با ثبت علت
- `SetNewSlotsModal` — تعریف اسلات‌های جدید
- `BlockedPeriodModal` — تعریف تعطیلات/مرخصی

**برنامه هفتگی (`weekly_schedules`):**

```
dayOfWeek: 0=شنبه, 1=یکشنبه, ..., 6=جمعه
slotsJson: JSON آرایه‌ای از بازه‌های زمانی چندگانه در روز
```

API Endpoints مرتبط:
```
GET/PUT /doctors/:id/schedule          — برنامه هفتگی
GET/PUT /doctors/:id/visit-types       — انواع ویزیت (video, phone, text, in_person, vip)
POST    /doctors/:id/available-slots   action=batch_generate — تولید اسلات ۴ هفته‌ای
POST    /doctors/:id/blocked-periods   — تعطیلات و مرخصی
```

**منطق جلوگیری از تداخل (Conflict Prevention):**

```typescript
// در AppointmentController.createAppointment:
for (const apt of existing) {
  if (isTimeIntervalOverlap(apt.startTime, apt.endTime, startTime, endTime)) {
    return { success: false, error: `تداخل با نوبت ${apt.patientName} ساعت ${apt.startTime}` };
  }
}
// همچنین بررسی blocked_periods:
for (const b of blockedRows) {
  if (b.isAllDay) return { success: false, error: 'ایام تعطیل' };
  if (b.startTime && isTimeIntervalOverlap(...)) return { success: false, error: 'ساعت مسدود' };
}
```

تمام عملیات ثبت، ویرایش و لغو نوبت در `BEGIN TRANSACTION ... COMMIT/ROLLBACK` اجرا می‌شوند.

---

### ماژول ۳: پنل ادمین (`/admin/*`)

#### مسیرهای Frontend

| مسیر | کامپوننت | توضیح |
|---|---|---|
| `/admin/dashboard` | `app/admin/dashboard/page.jsx` | داشبورد نظارتی کلی |
| `/admin/appointments` | `app/admin/appointments/page.jsx` | مانیتورینگ تمام نوبت‌ها |
| `/admin/doctors` | `app/admin/doctors/page.jsx` | مدیریت پزشکان |
| `/admin/patients` | `app/admin/patients/page.jsx` | مدیریت بیماران |
| `/admin/prescriptions` | `app/admin/prescriptions/page.jsx` | نظارت بر نسخه‌ها |
| `/admin/analytics` | `app/admin/analytics/page.jsx` | گزارش‌های تحلیلی |
| `/admin/finance` | `app/admin/finance/page.jsx` | گزارش‌های مالی |
| `/admin/content` | `app/admin/content/page.jsx` | مدیریت محتوا |
| `/admin/roles` | `app/admin/roles/page.jsx` | مدیریت نقش‌ها |
| `/admin/tickets` | `app/admin/tickets/page.jsx` | تیکت‌های پشتیبانی |
| `/admin/settings` | `app/admin/settings/page.jsx` | تنظیمات سامانه |

**محافظت سطح API:**

```typescript
// server/api/router.ts
router.use('/admin', (req, res, next) => {
  const user = authenticateRequest(req);
  if (!user) return res.status(401).json({ error: 'احراز هویت الزامی' });
  if (user.role !== 'admin') return res.status(403).json({ error: 'دسترسی غیرمجاز' });
  next();
});
```

**حریم خصوصی داده:**

در `GET /admin/patients`، فیلد `profileJson` (یادداشت‌های شخصی) قبل از ارسال با destructuring حذف می‌شود:

```typescript
const sanitizedPatients = patients.map((p) => {
  const { profileJson, ...safeFields } = p;
  return safeFields;
});
```

---

### ماژول ۴: نسخه‌نویسی الکترونیک و اتصال به سرویس‌های سازمان تأمین اجتماعی

#### صفحه نسخه‌نویسی (`app/doctor/prescriptions/page.jsx`)

صفحه ۱۶۸۹ خطی با قابلیت‌های کامل:

```
┌─────────────────────────────────────────────────────┐
│  1. انتخاب بیمار (جستجو در patients table)          │
│  2. استعلام استحقاق بیمه (deserve-info API)         │
│  3. جستجوی دارو از دارونامه (IRAN_PHARMACOPOEIA)   │
│  4. افزودن اقلام نسخه با SNOMED CT                  │
│  5. افزودن خدمات پاراکلینیک با تعرفه رسمی v25.2    │
│  6. تشخیص پزشک با ICD-10                            │
│  7. ارسال نسخه (SendEpresc/v2)                      │
│  8. دریافت head_EPRSC_ID و trackingCode             │
└─────────────────────────────────────────────────────┘
```

#### جریان OAuth 2.0 + PKCE

```
1. POST /tamin/oauth/authorize
   body: { client_id, code_challenge (SHA-256 of verifier), code_challenge_method: 'S256', scope, state }
   response: { data: { code, state } }
         ↓
2. POST /tamin/oauth/token
   body: { grant_type: 'authorization_code', code, code_verifier }
   server verifies: SHA-256(code_verifier) === code_challenge (constant-time)
   response: { data: { access_token, refresh_token, token_type: 'Bearer', expires_in: 3600 } }
         ↓
3. POST /tamin/oauth/token (refresh)
   body: { grant_type: 'refresh_token', refresh_token }
```

#### استعلام استحقاق بیمه

```
GET /tamin/patients/deserve-info/{requestBy}/{siamId}/{docId}/{nationalCode}
response: {
  nationalCode, isDeserved: true,
  patienT_INSURANCETYPE: 'تأمین اجتماعی',
  patienT_INSURANCEDATE: '14061229',
  siamId: '10023456'
}
```

**اعتبارسنجی کد ملی (Iranian National Code Checksum):**

کد ملی ۱۰ رقمی با الگوریتم Modulo 11 و بررسی یکسان نبودن همه ارقام اعتبارسنجی می‌شود. کد ملی `1111111111` رد می‌شود حتی اگر checksum صحیح باشد.

#### ارسال نسخه الکترونیک (`SendEpresc/v2`)

```
POST /tamin/interface/epresc/SendEpresc/v2
body: {
  patient: { nationalCode, mobileNo, name, family },
  prescDate: '14050823',   -- فرمت yyyymmdd جلالی
  docId, docNationalCode, docMobileNo, docMdid,
  siamId, prescType: 1|2,  -- 1=دارو, 2=پاراکلینیک
  terminology: 'SNOMED',
  noteDetailEprscs: [{
    srvType: '01',          -- 01=دارو, 02=آزمایش, 06=تصویربرداری
    srvCode, srvName, srvQty,
    formCode,               -- کد فرم دارویی SNOMED
    drugAmntId,             -- شناسه مقدار مصرف
    drugInstId,             -- شناسه دستورالعمل
    doseCode,               -- کد دوز
    methodUsageId,          -- شناسه روش مصرف (snomedCode: '260548002')
    icd10Code: 'I10',       -- کد ICD-10 بیماری
    itemPrice, insurancePrice, patientAmount,
    comment
  }],
  diagnosis
}
response: {
  family: 'SUCCESSFUL',
  data: {
    head_EPRSC_ID: '9149...',   -- شناسه سرنسخه رسمی
    trackingCode: 'TM...',      -- کد رهگیری
    totalRequestPrice,          -- مبلغ کل
    insuranceSharePrice,        -- 70% سهم تأمین
    patientAmount,              -- 30% فرانشیز
    taminStatus: 'REGISTERED'
  }
}
```

**قوانین اعتبارسنجی (Section 17):**

| خطا | شرط رد |
|---|---|
| `'کد ملی بیمار معتبر نمی باشد'` | Checksum نادرست یا ارقام یکسان |
| `'تاریخ نسخه نمی تواند از تاریخ روز بزرگتر باشد'` | `prescDate` در آینده |
| `'نسخه باید حداقل دارای یک خدمت یا قلم دارویی باشد'` | `noteDetailEprscs` خالی |
| `'تعداد خدمت باید بزرگتر از صفر باشد'` | `srvQty <= 0` |
| `'نسخه تکراری است'` | `patient_national_code + prescDate + srvCodes` تکراری |

#### Paraclinic Services (v25.2)

```
POST /tamin/ParaClinic/ParaEPresc/RequestList    -- استعلام لیست نسخ پاراکلینیک
POST /tamin/ParaClinic/ParaEPresc/RequestParPresc -- تأیید نسخه (response: { registeR_ID: 'REG...' })
```

تعرفه‌های پاراکلینیک نمونه:

| خدمت | کد | مبلغ کل | سهم بیمه (۷۰٪) | فرانشیز (۳۰٪) |
|---|---|---|---|---|
| CBC کامل | `069742-500` | ۹۵۰٬۰۰۰ ریال | ۶۶۵٬۰۰۰ | ۲۸۵٬۰۰۰ |
| قند خون ناشتا | `018262-600` | ۴۲۰٬۰۰۰ ریال | ۲۹۴٬۰۰۰ | ۱۲۶٬۰۰۰ |
| Lipid Profile | `002085-900` | ۱٬۴۰۰٬۰۰۰ ریال | ۹۸۰٬۰۰۰ | ۴۲۰٬۰۰۰ |
| MRI مغز | `030660-500` | ۸٬۵۰۰٬۰۰۰ ریال | ۵٬۹۵۰٬۰۰۰ | ۲٬۵۵۰٬۰۰۰ |

#### ذخیره‌سازی در SQLite

هر نسخه ارسال‌شده به طور همزمان در سه جدول ذخیره می‌شود:
1. `prescriptions` — اطلاعات پایه نسخه
2. `prescription_items` — اقلام دارویی/پاراکلینیکی
3. `tamin_eprescriptions` — رکورد رسمی تأمین اجتماعی (Audit Trail)

---

### ماژول ۵: مشاوره آنلاین و تله‌مدیسین

#### حالات نوبت

```
pending_confirmation → confirmed → in_waiting → in_progress → completed
                                                            → no_show
                     → cancelled (در هر مرحله)
```

#### یکپارچه‌سازی ویدیوکنفرانس (`src/utils/meetingService.js`)

**استراتژی دوگانه:**

```javascript
// 1. پیش‌فرض: Jitsi Meet (بدون نیاز به حساب، رایگان)
function getDoctorJitsiRoomUrl(doctorId) {
  return `https://meet.jit.si/Panah-Doctor-${safeId}`;
}

// 2. Google Meet: پزشک لینک خود را ثبت می‌کند
// ذخیره در localStorage: panah_meet_link_{appointmentId}
// همگام‌سازی real-time با BroadcastChannel API:
const broadcastChannel = new BroadcastChannel('panah_telemed_meeting_sync');
```

**اولویت‌بندی لینک:**
1. لینک Google Meet ثبت‌شده توسط پزشک (در localStorage)
2. اتاق پیش‌فرض Jitsi Meet بر اساس `doctorId`

**مزایا برای سالمندان:**
- هیچ نصب نرم‌افزاری نیاز نیست (Browser-based)
- لینک ثابت بر اساس ID پزشک — قابل bookmarkکردن
- دکمه ورود مستقیم از کارت نوبت

#### مشاوره متنی

مسیر `/doctor/consultations` — `app/doctor/consultations/page.jsx` — صفحه مدیریت پیام‌ها و مشاوره‌های متنی async.

---

### ماژول ۶: بخش آموزش‌های کاربردی (`/articles/*`)

#### مسیرهای Frontend

| مسیر | کامپوننت | توضیح |
|---|---|---|
| `/articles` | `app/articles/page.jsx` | فهرست مقالات آموزشی |
| `/articles/:id` | `app/articles/[id]/page.jsx` | مقاله کامل |

#### ساختار محتوا (`src/data/articlesData`)

**دسته‌بندی‌های محتوا:**
- قلب و عروق
- سلامت روان
- تغذیه و دیابت
- طب سالمندی و مفاصل
- بیماری‌های داخلی

**ویژگی‌های فنی:**

```jsx
// جستجوی full-text با useMemo:
const filteredArticles = useMemo(() => {
  return MOCK_ARTICLES.filter(article =>
    article.title.toLowerCase().includes(searchQuery) ||
    article.excerpt.toLowerCase().includes(searchQuery) ||
    article.tags?.some(t => t.toLowerCase().includes(searchQuery))
  );
}, [selectedCategory, searchQuery]);
```

- فیلتر بر اساس دسته‌بندی با Chip buttons
- نشان `تمام مقالات دارای تاییدیه علمی هستند`
- Lazy loading تصاویر مقالات (`loading="lazy"`)
- Hover animation با `group-hover:scale-105 transition-transform duration-500`

---

## 🔐 ۴. امنیت، یکپارچگی داده‌ها و تضمین کیفیت

### ۴.۱ احراز هویت (HMAC-SHA256)

ماژول `server/api/auth.ts` احراز هویت را با توکن‌های HMAC-SHA256 اجرا می‌کند (نه JWT استاندارد — سبک‌تر و بدون وابستگی):

```typescript
// ساختار توکن: base64url(payload) + '.' + HMAC-SHA256(payload)
export function createAuthToken(user: AuthUser, expiresInMs = 7*24*60*60*1000): string {
  const payload: TokenPayload = { ...user, issuedAt: Date.now(), expiresAt: now + expiresInMs };
  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', AUTH_SECRET).update(payloadBase64).digest('base64url');
  return `${payloadBase64}.${signature}`;
}

// تأیید با constant-time comparison (جلوگیری از timing attacks):
crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
```

**منابع توکن در درخواست (به ترتیب اولویت):**

1. `Authorization: Bearer <token>` header
2. `x-auth-token` header
3. Cookie `panah_auth_token` یا `auth_token`

**مهم:** هدرهای `x-user-role` و `x-doctor-id` ارائه‌شده توسط کلاینت هرگز به تنهایی پذیرفته نمی‌شوند.

---

### ۴.۲ کنترل دسترسی مبتنی بر نقش (RBAC)

| نقش | دسترسی‌ها |
|---|---|
| `patient` | فقط نوبت‌های خود، نسخه‌های خود |
| `doctor` | فقط نوبت‌های مربوط به خود (`isDoctorMatch`), بیماران خود |
| `admin` | دسترسی کامل به تمام منابع (`/admin/*`) |

```typescript
// isDoctorMatch: سازگاری با تغییرات ID (doc-1 vs doc-001)
export function isDoctorMatch(id1?: string, id2?: string): boolean {
  if (id1 === id2) return true;
  const num1 = parseInt(id1.replace(/[^0-9]/g, ''), 10);
  const num2 = parseInt(id2.replace(/[^0-9]/g, ''), 10);
  return !isNaN(num1) && !isNaN(num2) && num1 === num2;
}
```

---

### ۴.۳ جلوگیری از IDOR (Insecure Direct Object Reference)

هر endpoint نوبت قبل از برگرداندن داده، مالکیت را بررسی می‌کند:

```typescript
// پزشک فقط نوبت‌های خودش را می‌بیند:
if (user.role === 'doctor' && !isDoctorMatch(user.doctorId, apt.doctorId))
  return res.status(403).json({ error: 'دسترسی غیرمجاز' });

// بیمار فقط نوبت‌های خودش را می‌بیند:
if (user.role === 'patient') {
  const isMatch = (user.patientId && user.patientId === apt.patientId) ||
                  (user.phone && user.phone === apt.patientPhone);
  if (!isMatch) return res.status(403).json({ error: 'دسترسی غیرمجاز' });
}
```

**Privacy Protection در `/available-slots`:**

```typescript
// appointmentId از پاسخ عمومی حذف می‌شود:
const sanitizedSlots = slots.map(s => {
  if (!isPrivileged) { const { appointmentId, ...rest } = s; return rest; }
  return s;
});
```

---

### ۴.۴ یکپارچگی تراکنشی دوگانه (Double-Booking Prevention)

تمام عملیات حیاتی در تراکنش‌های SQLite اجرا می‌شوند:

```sql
BEGIN TRANSACTION;
  INSERT INTO appointments (...) VALUES (...);
  UPDATE available_slots SET status='booked', appointmentId=? WHERE ...;
  INSERT INTO appointment_history (...) VALUES (...);
COMMIT;
-- در صورت خطا: ROLLBACK
```

---

### ۴.۵ Client-Side Rate Limiting و Circuit Breaker

در `src/services/apiClient.ts`:

```typescript
const CIRCUIT_BREAKER_WINDOW_MS = 2000;
const CIRCUIT_BREAKER_THRESHOLD = 5;

// در صورت 5+ درخواست یکسان در 2 ثانیه:
// → پاسخ cached برگردانده می‌شود
// → stack trace در console چاپ می‌شود

// In-flight deduplication: درخواست‌های GET یکسان در حال اجرا:
if (inFlightRequests.has(requestKey)) return inFlightRequests.get(requestKey);
```

---

### ۴.۶ مجموعه آزمون‌های خودکار (`test/*.test.ts`)

تمام آزمون‌ها با `tsx` روی Node.js اجرا می‌شوند. هر آزمون از یک SQLite database جداگانه (isolated temporary database) استفاده می‌کند.

| فایل آزمون | حوزه پوشش |
|---|---|
| `test/appointmentService.test.ts` | چرخه کامل نوبت (ثبت، ویرایش، لغو) |
| `test/apiEndpoints.test.ts` | تمام endpoint‌های REST API |
| `test/e2eCrossPanel.test.ts` | جریان‌های End-to-End چندپانله |
| `test/phase2Integration.test.ts` | یکپارچگی دوفازی (نوبت + نسخه) |
| `test/phase25Security.test.ts` | ۱۸ آزمون امنیتی (IDOR + Token Forge + Privacy) |
| `test/phase3Journeys.test.ts` | سفرهای کاربری فاز ۳ |
| `test/doctorPrescriptions.test.ts` | صدور نسخه الکترونیک |
| `test/patientMedications.test.ts` | تبعیت دارویی بیمار |
| `test/networkLeakAssertion.test.ts` | بررسی نشت شبکه |
| `test/taminGateway.test.ts` | ۲۷ آزمون یکپارچگی تأمین اجتماعی |

#### نمونه آزمون‌های Phase 2.5 Security (پوشش‌دهی IDOR)

```
✓ ۱.۱  Unauthenticated request → 401
✓ ۱.۲  Spoofed x-user-role header without token → 401
✓ ۱.۳  Tampered token with forged signature → 401
✓ ۱.۴  Expired token → 401
✓ ۱.۵  Legitimate admin token → 200
✓ ۲.۱  Doctor A reading Doctor B's appointment → 403
✓ ۲.۲  Doctor A rescheduling Doctor B's appointment → 403
✓ ۲.۳  Doctor A cancelling Doctor B's appointment → 403
✓ ۲.۴  Patient A reading Patient B's appointment → 403
✓ ۲.۵  Patient A modifying Patient B's appointment → 403
✓ ۲.۶  Unauthenticated access to appointment details → 401
✓ ۲.۷  Doctor/Patient accessing /admin/* → 403
✓ ۲.۸  Doctor A reading own appointment → 200
✓ ۲.۹  Patient A reading own appointment → 200
✓ ۲.۱۰ Admin reading any appointment → 200
✓ ۳.۱  Public available-slots: appointmentId not leaked
✓ ۳.۲  Admin patients: profileJson stripped
✓ ۳.۳  GET /appointments: auto-scoped to doctorId
```

#### نمونه آزمون‌های Tamin Gateway (پوشش‌دهی تأمین اجتماعی)

```
✓ ۱.۱  OAuth PKCE: authorize → code (state echoed)
✓ ۱.۲  OAuth: code + valid verifier → access_token + refresh_token
✓ ۱.۳  OAuth: wrong verifier → 400 'کد اعتبارسنجی PKCE نامعتبر'
✓ ۱.۴  OAuth: refresh_token → new access_token
✓ ۲.۱  deserve-info: valid national code → isDeserved=true, insuranceType
✓ ۲.۲  deserve-info: invalid checksum → 400 'کد ملی بیمار معتبر نمی باشد'
✓ ۳.۱  SNOMED CT catalogs: methodUsages.snomedCode='260548002'
✓ ۳.۲  ICD-10 + paraclinic tariffs: CBC=950000, insurance=665000(70%)
✓ ۴.۱  SendEpresc: invalid national code → 400
✓ ۴.۲  SendEpresc: future prescDate → 400
✓ ۴.۳  SendEpresc: empty items → 400
✓ ۴.۴  SendEpresc: srvQty=0 → 400
✓ ۵.۱  Successful SendEpresc → head_EPRSC_ID('9149...') + trackingCode('TM...')
✓ ۵.۲  Duplicate prescription → 400 'نسخه تکراری است'
✓ ۶.۱  epresc/detail: items and codes retrieved
✓ ۶.۲  edit: taminStatus → 'EDITED'
✓ ۷.۱  Paraclinic (prescType=2): CBC+MRI financial splits verified
✓ ۷.۲  RequestList: IS_PRICE=6615000, patienT_AMOUNT=2835000
✓ ۷.۳  RequestParPresc: registeR_ID starts with 'REG', status='CONFIRMED'
✓ ۷.۴  Confirmed presc: edit/delete rejected
✓ ۸.۱  SQLite prescriptions: head_eprsc_id, tracking_code, national_code
✓ ۸.۲  SQLite prescription_items: srvType='01', srvCode correct
✓ ۸.۳  SQLite tamin_eprescriptions: presc_type=2, status='CONFIRMED'
```

---

### ۴.۷ اعتبارسنجی کد ملی ایران

الگوریتم پیاده‌سازی‌شده در `TaminGatewayService`:

```typescript
// الگوریتم Modulo 11 ایران:
// 1. بررسی یکسان نبودن همه ارقام (1111111111 رد می‌شود)
// 2. وزن‌دهی ارقام ۱ تا ۹ از راست
// 3. مقایسه باقی‌مانده تقسیم بر ۱۱ با رقم کنترل (رقم دهم)
```

---

## ساختار پروژه

```
panah-main/
├── app/                          # صفحات Next.js-compatible (React SPA)
│   ├── admin/                    # پنل مدیریت (۱۱ صفحه)
│   ├── doctor/                   # پنل پزشک (۹ صفحه)
│   ├── patient/                  # پنل بیمار (۵ صفحه)
│   ├── doctors/                  # فهرست و پروفایل عمومی پزشکان
│   ├── articles/                 # محتوای آموزشی
│   ├── login/                    # صفحه ورود
│   └── layout.jsx                # Layout اصلی + AccessibilityWidget
├── components/
│   ├── AccessibilityWidget.jsx   # ویجت تنظیم اندازه قلم (A/A+/A++)
│   └── layout/                   # Navbar، Footer
├── server/
│   ├── api/
│   │   ├── auth.ts               # HMAC-SHA256 توکن، RBAC، loginUser
│   │   ├── controller.ts         # AppointmentController (1687 خط)
│   │   ├── middleware.ts         # Express middleware integration
│   │   └── router.ts             # تمام ۴۰+ endpoint (1010 خط)
│   ├── db/
│   │   ├── database.ts           # DatabaseSync client، WAL mode
│   │   ├── schema.ts             # 11 جدول + migrations
│   │   └── seed.ts               # مقداردهی اولیه دیتابیس
│   ├── data/
│   │   ├── panah.db              # SQLite production database
│   │   └── sympad.db             # SQLite alternative path
│   └── services/
│       └── taminGatewayService.ts  # OAuth PKCE، deserve-info، SendEpresc/v2
├── src/
│   ├── components/               # کامپوننت‌های shared
│   │   ├── doctor/appointments/  # AppointmentsListTab، DoctorScheduleTab، …
│   │   └── patient/              # PatientAppointmentCard
│   ├── data/
│   │   ├── pharmacopoeia.ts      # دارونامه رسمی ایران (IRAN_PHARMACOPOEIA)
│   │   ├── articlesData.js       # محتوای آموزشی
│   │   └── mockData.ts           # داده‌های نمونه
│   ├── fonts/                    # IRANSansXFaNum (11 وزن) + Rokh (14 وزن)
│   ├── layouts/                  # DashboardLayout، PublicLayout
│   ├── services/
│   │   ├── apiClient.ts          # HTTP client + Circuit Breaker + Dedup
│   │   └── appointmentService.ts # Service layer نوبت‌ها
│   └── utils/
│       ├── jalaliDate.ts         # کتابخانه کامل تقویم جلالی (zero-dependency)
│       ├── formatters.ts         # toPersianDigits و …
│       ├── auth.ts               # getSession، setSession
│       ├── audio.ts              # صداهای اعلان
│       └── meetingService.js     # Jitsi/Google Meet integration
├── test/                         # ۱۰ مجموعه آزمون (tsx)
├── .github/workflows/deploy.yml  # GitHub Actions → GitHub Pages
├── vite.config.ts                # panahApiPlugin + base='/panah/'
├── tailwind.config.js            # IRANSansX، پالت emerald، RTL
├── tsconfig.json
└── package.json
```

---

## متغیرهای محیطی

```bash
GEMINI_API_KEY=...        # Gemini AI API — تزریق خودکار توسط AI Studio
APP_URL=...               # آدرس اصلی سامانه
PANAH_AUTH_SECRET=...     # کلید مخفی HMAC-SHA256 (در صورت خالی بودن: مقدار پیش‌فرض)
panah_DB_PATH=...         # مسیر database (برای آزمون‌های جداگانه)
DISABLE_HMR=true          # غیرفعال‌کردن Hot Module Replacement
```

---

> **نکته آکادمیک:** تمام اطلاعات فنی این مستند مستقیماً از کد منبع استخراج شده‌اند. هر endpoint، نام جدول، کامپوننت، و ویژگی فنی ذکرشده در کد واقعی پروژه موجود و قابل بررسی است.
