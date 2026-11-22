/**
 * Jalali (Persian) Date Utility Library
 * High-performance, zero-dependency mathematical implementation for astronomical Jalali calendar.
 */

export const JALALI_MONTH_NAMES = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

export const PERSIAN_WEEKDAY_NAMES = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
];

export const PERSIAN_WEEKDAY_SHORT = [
  'ش',
  'ی',
  'د',
  'س',
  'چ',
  'پ',
  'ج',
];

/**
 * Converts Gregorian date to Jalali date
 * @returns [year, month (1-12), day (1-31)]
 */
export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy = (gy <= 1600) ? 0 : 979;
  gy -= (gy <= 1600) ? 621 : 1600;
  const gy2 = (gm > 2) ? (gy + 1) : gy;
  let days = (365 * gy) + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) - 80 + gd + g_d_m[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  jy += Math.floor((days - 1) / 365);
  if (days > 0) days = (days - 1) % 365;
  const jm = (days < 186) ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));
  return [jy, jm, jd];
}

/**
 * Converts Jalali date to Gregorian date
 * @returns [year, month (1-12), day (1-31)]
 */
export function jalaliToGregorian(jy: number, jm: number, jd: number): [number, number, number] {
  let gy = (jy <= 979) ? 621 : 1600;
  jy -= (jy <= 979) ? 0 : 979;
  let days = (365 * jy) + (Math.floor(jy / 33) * 8) + Math.floor(((jy % 33) + 3) / 4) + 78 + jd + ((jm < 7) ? (jm - 1) * 31 : ((jm - 7) * 30) + 186);
  gy += 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  gy += Math.floor((days - 1) / 365);
  if (days > 0) days = (days - 1) % 365;
  const sal_a = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (gm = 0; gm < 13; gm++) {
    const v = sal_a[gm];
    if (days < v) break;
    days -= v;
  }
  const gd = days + 1;
  return [gy, gm, gd];
}

/**
 * Checks if a Jalali year is leap year
 */
export function isJalaliLeapYear(jy: number): boolean {
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  let bl = breaks.length;
  let jp = breaks[0];
  let jm: number;
  let jump: number;
  let n: number;

  if (jy < jp || jy >= breaks[bl - 1]) {
    throw new Error('Invalid Jalali year ' + jy);
  }

  for (let i = 1; i < bl; i += 1) {
    jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    jp = jm;
  }
  n = jy - jp;

  if (jump! - n < 6) n = n - jump! + (Math.floor((jump! + 4) / 33) * 33);
  let leap = ((n + 1) % 33) - 1;
  if (leap === -1) leap = 4;
  return leap % 4 === 0;
}

/**
 * Returns total days in a Jalali month
 */
export function getDaysInJalaliMonth(jy: number, jm: number): number {
  if (jm >= 1 && jm <= 6) return 31;
  if (jm >= 7 && jm <= 11) return 30;
  if (jm === 12) {
    return isJalaliLeapYear(jy) ? 30 : 29;
  }
  return 30;
}

/**
 * Returns Persian weekday index (0 for شنبه, 1 for یکشنبه, ..., 6 for جمعه)
 */
export function getPersianWeekdayIndex(date: Date): number {
  const gDay = date.getDay(); // 0 is Sunday, 6 is Saturday
  return (gDay + 1) % 7;
}

/**
 * Converts a standard Date object to Persian date parts { jy, jm, jd, weekdayIndex, weekdayName, monthName }
 */
export function getPersianDateParts(date: Date = new Date()) {
  const [jy, jm, jd] = gregorianToJalali(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const weekdayIndex = getPersianWeekdayIndex(date);
  return {
    jy,
    jm,
    jd,
    weekdayIndex,
    weekdayName: PERSIAN_WEEKDAY_NAMES[weekdayIndex],
    monthName: JALALI_MONTH_NAMES[jm - 1],
  };
}

/**
 * Formats a Date object to Persian string (e.g. "شنبه ۲۴ مهر ۱۴۰۵" or "۱۴۰۵/۰۷/۲۴")
 */
export function formatPersianDate(
  dateInput: Date | string,
  format: 'full' | 'short' | 'dateOnly' | 'monthDay' = 'full'
): string {
  const date = typeof dateInput === 'string' ? parseISODate(dateInput) : dateInput;
  if (!date || isNaN(date.getTime())) return '';

  const { jy, jm, jd, weekdayName, monthName } = getPersianDateParts(date);
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  const toFa = (num: number) => String(num).replace(/[0-9]/g, (d) => persianDigits[parseInt(d, 10)]);

  switch (format) {
    case 'full':
      return `${weekdayName} ${toFa(jd)} ${monthName} ${toFa(jy)}`;
    case 'monthDay':
      return `${toFa(jd)} ${monthName}`;
    case 'short':
      return `${weekdayName} ${toFa(jd)} ${monthName}`;
    case 'dateOnly':
    default:
      const mm = jm < 10 ? `۰${toFa(jm)}` : toFa(jm);
      const dd = jd < 10 ? `۰${toFa(jd)}` : toFa(jd);
      return `${toFa(jy)}/${mm}/${dd}`;
  }
}

/**
 * Converts Date object to ISO date string "YYYY-MM-DD"
 */
export function toISODateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parses "YYYY-MM-DD" string safely into a Date object at 00:00:00 local time
 */
export function parseISODate(isoStr: string): Date {
  if (!isoStr) return new Date();
  const parts = isoStr.split('-').map(Number);
  if (parts.length < 3) return new Date(isoStr);
  return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0);
}

/**
 * Creates Date from Jalali year, month (1-12), and day (1-31)
 */
export function jalaliToDate(jy: number, jm: number, jd: number): Date {
  const [gy, gm, gd] = jalaliToGregorian(jy, jm, jd);
  return new Date(gy, gm - 1, gd, 0, 0, 0, 0);
}

/**
 * Adds days to a Date object and returns new Date
 */
export function addDays(date: Date, days: number): Date {
  const res = new Date(date.getTime());
  res.setDate(res.getDate() + days);
  return res;
}

/**
 * Checks if two dates are the same calendar day
 */
export function isSameDay(d1: Date | string, d2: Date | string): boolean {
  const date1 = typeof d1 === 'string' ? parseISODate(d1) : d1;
  const date2 = typeof d2 === 'string' ? parseISODate(d2) : d2;
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

/**
 * Checks if a given date string (YYYY-MM-DD) is in the past compared to today
 */
export function isDateInPast(isoDateStr: string, timeStr?: string): boolean {
  const target = parseISODate(isoDateStr);
  const now = new Date();
  const todayOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

  if (target < todayOnly) return true;
  if (target > todayOnly) return false;

  // Same day: check time if provided
  if (timeStr) {
    const [th, tm] = timeStr.split(':').map(Number);
    const targetTimeMinutes = th * 60 + tm;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return targetTimeMinutes < nowMinutes;
  }

  return false;
}

/**
 * Converts "HH:mm" time string to total minutes from midnight
 */
export function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  // Clean potential Persian digits if any
  const normalized = timeStr.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const [h, m] = normalized.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Converts total minutes from midnight to "HH:mm" string
 */
export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Checks if two time intervals [start1, end1] and [start2, end2] overlap
 */
export function isTimeIntervalOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);

  return Math.max(s1, s2) < Math.min(e1, e2);
}

/**
 * Converts English or Arabic numerals to Persian numerals
 */
export function toFaDigits(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(val).replace(/[0-9]/g, (d) => persianDigits[parseInt(d, 10)]);
}
