import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Calendar,
  Clock,
  User,
  Video,
  Phone,
  Building2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  RotateCcw,
  Plus,
  ExternalLink,
  Ban,
  CalendarDays,
  Sparkles,
} from 'lucide-react';
import { toPersianDigits } from '../../../utils/formatters';
import {
  gregorianToJalali,
  jalaliToGregorian,
  jalaliToDate,
  getDaysInJalaliMonth,
  getPersianWeekdayIndex,
  getPersianDateParts,
  formatPersianDate,
  toISODateString,
  parseISODate,
  addDays,
  isSameDay,
  isDateInPast,
  JALALI_MONTH_NAMES,
  PERSIAN_WEEKDAY_NAMES,
} from '../../../utils/jalaliDate';
import { AppointmentService } from '../../../services/appointmentService';

export default function AppointmentsCalendarTab({
  doctorId = 'doc-001',
  appointments = [],
  onOpenDetails,
  onOpenReschedule,
  onOpenCancel,
  onOpenNewSlotModal,
}) {
  const [calendarView, setCalendarView] = useState('month'); // 'month' | 'week' | 'day'

  // Current Persian year and month for calendar navigation
  const todayParts = useMemo(() => getPersianDateParts(new Date()), []);
  const [currentJy, setCurrentJy] = useState(todayParts.jy);
  const [currentJm, setCurrentJm] = useState(todayParts.jm);
  const [selectedDateIso, setSelectedDateIso] = useState(toISODateString(new Date()));

  // Available slots for doctor
  const allSlots = useMemo(() => {
    return AppointmentService.getAvailableSlots(doctorId);
  }, [doctorId, appointments]);

  // Blocked periods
  const blockedPeriods = useMemo(() => {
    return AppointmentService.getBlockedPeriods(doctorId);
  }, [doctorId]);

  // Month navigation
  const handlePrevMonth = () => {
    if (currentJm === 1) {
      setCurrentJy((y) => y - 1);
      setCurrentJm(12);
    } else {
      setCurrentJm((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentJm === 12) {
      setCurrentJy((y) => y + 1);
      setCurrentJm(1);
    } else {
      setCurrentJm((m) => m + 1);
    }
  };

  const handleJumpToToday = () => {
    const p = getPersianDateParts(new Date());
    setCurrentJy(p.jy);
    setCurrentJm(p.jm);
    setSelectedDateIso(toISODateString(new Date()));
  };

  // Days in current Jalali month grid
  const monthCalendarData = useMemo(() => {
    const totalDays = getDaysInJalaliMonth(currentJy, currentJm);
    // Find weekday index of day 1 of this month
    const firstDayDate = jalaliToDate(currentJy, currentJm, 1);
    const startWeekdayIndex = getPersianWeekdayIndex(firstDayDate); // 0 (Sat) to 6 (Fri)

    const days = [];
    // Padding before day 1
    for (let p = 0; p < startWeekdayIndex; p++) {
      days.push({ isPadding: true, key: `pad-pre-${p}` });
    }

    // Days 1..totalDays
    for (let dayNum = 1; dayNum <= totalDays; dayNum++) {
      const d = jalaliToDate(currentJy, currentJm, dayNum);
      const isoStr = toISODateString(d);
      const isToday = isSameDay(d, new Date());
      const isPast = isDateInPast(isoStr);

      // Booked appointments on this day
      const dayAppointments = appointments.filter((a) => a.date === isoStr);
      const bookedCount = dayAppointments.filter((a) => a.status !== 'cancelled').length;
      const cancelledCount = dayAppointments.filter((a) => a.status === 'cancelled').length;

      // Available free slots on this day
      const daySlots = allSlots.filter((s) => s.date === isoStr && !s.isBooked && !s.isBlocked);
      const freeSlotsCount = daySlots.length;

      // Blocked check
      const isBlocked = blockedPeriods.some(
        (b) => b.isAllDay && isoStr >= b.startDate && isoStr <= b.endDate
      );

      days.push({
        isPadding: false,
        key: `day-${isoStr}`,
        dayNum,
        isoStr,
        dateObj: d,
        isToday,
        isPast,
        isBlocked,
        bookedCount,
        cancelledCount,
        freeSlotsCount,
      });
    }

    return { days, startWeekdayIndex, totalDays };
  }, [currentJy, currentJm, appointments, allSlots, blockedPeriods]);

  // Current Week Days (Saturday to Friday) based on selectedDateIso
  const weekCalendarDays = useMemo(() => {
    const baseDate = parseISODate(selectedDateIso);
    const weekdayIdx = getPersianWeekdayIndex(baseDate); // 0 (Sat) to 6 (Fri)
    const satOffset = -weekdayIdx; // Saturday is index 0

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(baseDate, satOffset + i);
      const isoStr = toISODateString(d);
      const parts = getPersianDateParts(d);

      const dayAppointments = appointments.filter((a) => a.date === isoStr);
      const daySlots = allSlots.filter((s) => s.date === isoStr);

      const isBlocked = blockedPeriods.some(
        (b) => b.isAllDay && isoStr >= b.startDate && isoStr <= b.endDate
      );

      weekDays.push({
        dateObj: d,
        isoStr,
        weekdayName: parts.weekdayName,
        monthDayText: `${toPersianDigits(parts.jd)} ${parts.monthName}`,
        isToday: isSameDay(d, new Date()),
        isBlocked,
        appointments: dayAppointments,
        slots: daySlots,
      });
    }
    return weekDays;
  }, [selectedDateIso, appointments, allSlots, blockedPeriods]);

  // Selected Day Items for Daily View
  const selectedDayItems = useMemo(() => {
    const dayAppointments = appointments.filter((a) => a.date === selectedDateIso);
    const daySlots = allSlots.filter((s) => s.date === selectedDateIso);

    // Merge slots and appointments into a unified chronological schedule
    const unified = [];

    // Add all appointments
    for (const apt of dayAppointments) {
      unified.push({
        kind: 'appointment',
        time: apt.startTime,
        endTime: apt.endTime,
        item: apt,
      });
    }

    // Add unbooked free slots
    for (const slot of daySlots) {
      if (!slot.isBooked && !slot.isBlocked) {
        // Only add if no appointment already occupying this exact time
        const alreadyCovered = dayAppointments.some(
          (a) => a.startTime === slot.startTime && a.status !== 'cancelled'
        );
        if (!alreadyCovered) {
          unified.push({
            kind: 'free_slot',
            time: slot.startTime,
            endTime: slot.endTime,
            item: slot,
          });
        }
      }
    }

    // Sort chronologically
    return unified.sort((a, b) => a.time.localeCompare(b.time));
  }, [selectedDateIso, appointments, allSlots]);

  return (
    <div className="space-y-6 font-rokh text-slate-900">
      {/* 1. Header Toolbar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Navigation & Month Title */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={calendarView === 'month' ? handleNextMonth : () => setSelectedDateIso(toISODateString(addDays(parseISODate(selectedDateIso), calendarView === 'week' ? 7 : 1)))}
                className="w-8 h-8 rounded-lg hover:bg-white text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                title="دوره بعدی"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleJumpToToday}
                className="px-3 h-8 rounded-lg hover:bg-white text-xs font-bold text-slate-700 transition-colors cursor-pointer"
              >
                امروز
              </button>
              <button
                type="button"
                onClick={calendarView === 'month' ? handlePrevMonth : () => setSelectedDateIso(toISODateString(addDays(parseISODate(selectedDateIso), calendarView === 'week' ? -7 : -1)))}
                className="w-8 h-8 rounded-lg hover:bg-white text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                title="دوره قبلی"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-700" />
              <span>
                {calendarView === 'month'
                  ? `${JALALI_MONTH_NAMES[currentJm - 1]} ${toPersianDigits(currentJy)}`
                  : calendarView === 'week'
                  ? `هفته جاری (${formatPersianDate(selectedDateIso, 'monthDay')})`
                  : formatPersianDate(selectedDateIso, 'full')}
              </span>
            </h3>
          </div>

          {/* View Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl self-start sm:self-auto">
            {[
              { id: 'month', label: 'نمای ماهانه' },
              { id: 'week', label: 'نمای هفتگی' },
              { id: 'day', label: 'نمای روزانه' },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setCalendarView(v.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  calendarView === v.id
                    ? 'bg-white text-teal-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* Status Color Legend */}
        <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-bold">راهنمای وضعیت‌ها:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-slate-600">زمان آزاد و قابل رزرو</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-700" />
            <span className="text-slate-600">نوبت رزرو شده</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-slate-600">زمان مسدود / مرخصی</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="text-slate-600">لغو شده</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            <span className="text-slate-600">زمان گذشته</span>
          </div>
        </div>
      </div>

      {/* 2. CALENDAR VIEWS */}

      {/* VIEW 1: MONTHLY GRID */}
      {calendarView === 'month' && (
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-3">
          {/* Weekday Columns Header */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center pb-2 border-b border-slate-100">
            {PERSIAN_WEEKDAY_NAMES.map((wName, idx) => (
              <div
                key={idx}
                className={`text-xs font-bold ${
                  idx === 6 ? 'text-rose-500' : 'text-slate-600'
                }`}
              >
                <span className="hidden sm:inline">{wName}</span>
                <span className="sm:hidden">{wName.slice(0, 1)}</span>
              </div>
            ))}
          </div>

          {/* Grid of Days */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {monthCalendarData.days.map((item) => {
              if (item.isPadding) {
                return (
                  <div
                    key={item.key}
                    className="min-h-20 sm:min-h-24 p-2 rounded-2xl bg-slate-50/40 border border-transparent"
                  />
                );
              }

              const isSelected = selectedDateIso === item.isoStr;

              return (
                <div
                  key={item.key}
                  onClick={() => {
                    setSelectedDateIso(item.isoStr);
                  }}
                  className={`min-h-20 sm:min-h-24 p-2 sm:p-2.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-teal-600 bg-teal-50/50 shadow-xs ring-2 ring-teal-600'
                      : item.isToday
                      ? 'border-teal-300 bg-teal-50/20'
                      : item.isBlocked
                      ? 'border-amber-200 bg-amber-50/40'
                      : 'border-slate-100 hover:border-slate-300 bg-white'
                  }`}
                >
                  {/* Top row: day number and today indicator */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs sm:text-sm font-black ${
                        item.isToday
                          ? 'w-6 h-6 rounded-full bg-teal-800 text-white flex items-center justify-center'
                          : item.isPast
                          ? 'text-slate-400'
                          : 'text-slate-800'
                      }`}
                    >
                      {toPersianDigits(item.dayNum)}
                    </span>

                    {item.isBlocked && (
                      <span className="text-[10px] text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded font-bold">
                        تعطیل
                      </span>
                    )}
                  </div>

                  {/* Badges */}
                  <div className="space-y-1 mt-1 text-[10px]">
                    {item.bookedCount > 0 && (
                      <div className="px-1.5 py-0.5 rounded-md bg-teal-100 text-teal-900 font-bold truncate">
                        {toPersianDigits(item.bookedCount)} رزرو
                      </div>
                    )}

                    {item.freeSlotsCount > 0 && (
                      <div className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-bold truncate">
                        {toPersianDigits(item.freeSlotsCount)} آزاد
                      </div>
                    )}

                    {item.cancelledCount > 0 && (
                      <div className="px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-800 font-medium truncate">
                        {toPersianDigits(item.cancelledCount)} لغو
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Selected Day Bar */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-slate-700">
              روز انتخاب شده: <span className="font-bold text-teal-800">{formatPersianDate(selectedDateIso, 'full')}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCalendarView('day')}
                className="h-8 px-3 bg-teal-800 hover:bg-teal-900 text-white rounded-xl font-bold transition-colors cursor-pointer"
              >
                مشاهده برنامه این روز &larr;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: WEEKLY VIEW */}
      {calendarView === 'week' && (
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {weekCalendarDays.map((colDay, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl border space-y-2.5 min-h-64 ${
                  colDay.isToday
                    ? 'bg-teal-50/40 border-teal-300 ring-1 ring-teal-300'
                    : colDay.isBlocked
                    ? 'bg-amber-50/40 border-amber-200'
                    : 'bg-slate-50/50 border-slate-200'
                }`}
              >
                {/* Column Day Header */}
                <div className="text-center pb-2 border-b border-slate-200/60">
                  <div className="text-xs font-bold text-slate-800">{colDay.weekdayName}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{colDay.monthDayText}</div>
                  {colDay.isToday && (
                    <span className="inline-block mt-1 text-[10px] font-bold text-teal-800 bg-teal-100 px-2 py-0.2 rounded-full">
                      امروز
                    </span>
                  )}
                  {colDay.isBlocked && (
                    <span className="inline-block mt-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.2 rounded-full">
                      تعطیل / مسدود
                    </span>
                  )}
                </div>

                {/* Slots and Appointments */}
                <div className="space-y-1.5 overflow-y-auto max-h-96">
                  {colDay.appointments.map((apt) => (
                    <div
                      key={apt.id}
                      onClick={() => onOpenDetails(apt)}
                      className={`p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                        apt.status === 'cancelled'
                          ? 'bg-rose-50 border-rose-200 text-rose-800'
                          : 'bg-teal-800 text-white shadow-2xs'
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between text-[11px]">
                        <span>{toPersianDigits(apt.startTime)}</span>
                        <span>{apt.typeTitle}</span>
                      </div>
                      <div className="text-[10px] mt-0.5 truncate">{apt.patientName}</div>
                    </div>
                  ))}

                  {/* Free slots */}
                  {colDay.slots
                    .filter((s) => !s.isBooked && !s.isBlocked)
                    .map((s) => (
                      <div
                        key={s.id}
                        className="p-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 font-medium text-center"
                      >
                        {toPersianDigits(s.startTime)} (آزاد)
                      </div>
                    ))}

                  {colDay.appointments.length === 0 && colDay.slots.length === 0 && (
                    <div className="py-8 text-center text-[11px] text-slate-400">
                      نوبتی نیست
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 3: DAILY TIMELINE */}
      {calendarView === 'day' && (
        <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
            <div>
              <h4 className="text-base font-black text-slate-900">
                برنامه روزانه: {formatPersianDate(selectedDateIso, 'full')}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                فهرست کامل نوبت‌های بیماران و زمان‌های خالی در این تاریخ
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenNewSlotModal}
              className="h-9 px-3.5 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>افزودن زمان آزاد دستی</span>
            </button>
          </div>

          {selectedDayItems.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Clock className="w-6 h-6" />
              </div>
              <div className="text-sm font-bold text-slate-700">هیچ نوبت یا ساعت آزادی برای این روز تعریف نشده است</div>
              <p className="text-xs text-slate-400">
                می‌توانید با دکمه بالا یک ساعت خالی جدید تعریف کنید یا از تب «برنامه کاری» ساعات هفتگی خود را فعال فرمایید.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDayItems.map((entry, idx) => {
                if (entry.kind === 'appointment') {
                  const apt = entry.item;
                  return (
                    <div
                      key={apt.id || idx}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded-xl bg-teal-800 text-white flex flex-col items-center justify-center font-bold">
                          <span>{toPersianDigits(apt.startTime)}</span>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">
                            {apt.patientName} ({toPersianDigits(apt.patientAge)} ساله)
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            {apt.typeTitle} • علت مراجعه: {apt.reason}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={() => onOpenDetails(apt)}
                          className="h-8 px-3 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                        >
                          مشاهده جزئیات
                        </button>
                        {apt.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => onOpenReschedule(apt)}
                            className="h-8 px-2.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                          >
                            تغییر زمان
                          </button>
                        )}
                      </div>
                    </div>
                  );
                } else {
                  const slot = entry.item;
                  return (
                    <div
                      key={slot.id || idx}
                      className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                          {toPersianDigits(slot.startTime)}
                        </div>
                        <div>
                          <div className="font-bold text-emerald-950">
                            زمان آزاد جهت رزرو ({slot.typeTitle})
                          </div>
                          <div className="text-[11px] text-emerald-700">
                            تا ساعت {toPersianDigits(slot.endTime)} ({toPersianDigits(slot.durationMinutes)} دقیقه)
                          </div>
                        </div>
                      </div>

                      <span className="text-[11px] font-bold text-emerald-800 bg-white px-2.5 py-1 rounded-full border border-emerald-200">
                        آماده رزرو بیمار
                      </span>
                    </div>
                  );
                }
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
