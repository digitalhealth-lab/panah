import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Ban,
  CalendarOff,
} from 'lucide-react';
import { toPersianDigits } from '../../../utils/formatters';
import {
  toISODateString,
  formatPersianDate,
  addDays,
} from '../../../utils/jalaliDate';
import { AppointmentService } from '../../../services/appointmentService';

export default function BlockedPeriodModal({
  doctorId = 'doc-001',
  isOpen,
  onClose,
  onBlockedPeriodAdded,
}) {
  if (!isOpen) return null;

  const todayIso = toISODateString(new Date());

  const [type, setType] = useState('hourly'); // 'hourly' | 'single_day' | 'multi_day'
  const [startDate, setStartDate] = useState(todayIso);
  const [endDate, setEndDate] = useState(todayIso);
  const [startTime, setStartTime] = useState('14:00');
  const [endTime, setEndTime] = useState('17:00');
  const [reason, setReason] = useState('جلسه کاری و عدم امکان حضور در مطب');
  const [conflictAppointments, setConflictAppointments] = useState([]);
  const [showConflictWarning, setShowConflictWarning] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTypeChange = (newType) => {
    setType(newType);
    setShowConflictWarning(false);
    setConflictAppointments([]);
    if (newType === 'hourly' || newType === 'single_day') {
      setEndDate(startDate);
    } else if (newType === 'multi_day') {
      setEndDate(toISODateString(addDays(new Date(), 3)));
    }
  };

  const handleStartDateChange = (val) => {
    setStartDate(val);
    if (type !== 'multi_day') {
      setEndDate(val);
    }
    setShowConflictWarning(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    const isAllDay = type === 'single_day' || type === 'multi_day';

    // First check conflict with existing bookings if not already confirmed
    if (!showConflictWarning) {
      const conflicts = AppointmentService.checkBookingsInBlockedRange(
        doctorId,
        startDate,
        endDate,
        startTime,
        endTime,
        isAllDay
      );

      if (conflicts.length > 0) {
        setConflictAppointments(conflicts);
        setShowConflictWarning(true);
        return; // Pause submission and ask user to confirm!
      }
    }

    setIsSubmitting(true);
    try {
      const res = AppointmentService.addBlockedPeriod({
        doctorId,
        title: reason.trim() || 'زمان مسدود شده',
        type: type === 'multi_day' ? 'leave' : type === 'single_day' ? 'holiday' : 'blocked_slot',
        startDate,
        endDate,
        startTime: isAllDay ? undefined : startTime,
        endTime: isAllDay ? undefined : endTime,
        isAllDay,
        reason: reason.trim() || 'علت ثبت نشده',
      });

      if (res.success) {
        onBlockedPeriodAdded();
        onClose();
      } else {
        setErrorMessage('خطا در ثبت زمان مسدود شده.');
      }
    } catch {
      setErrorMessage('خطایی رخ داد.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto font-rokh text-slate-900">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative space-y-5 animate-in fade-in zoom-in-95 duration-150 my-8 text-right">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <CalendarOff className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                مدیریت تعطیلات و مسدودسازی زمان
              </h3>
              <p className="text-xs text-slate-500">
                تنظیم مرخصی یا عدم پذیرش بیمار در بازه‌های مشخص
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Mode Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              نوع مسدودسازی / تعطیلی:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'hourly', label: 'بازه ساعتی خاص' },
                { id: 'single_day', label: 'یک روز کامل' },
                { id: 'multi_day', label: 'مرخصی چند روزه' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleTypeChange(opt.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                    type === opt.id
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                {type === 'multi_day' ? 'از تاریخ:' : 'تاریخ موردنظر:'}
              </label>
              <input
                type="date"
                value={startDate}
                min={todayIso}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 text-center font-mono focus:outline-none focus:border-amber-600"
              />
              <div className="text-[10px] text-slate-400 mt-1">
                {formatPersianDate(startDate, 'short')}
              </div>
            </div>

            {type === 'multi_day' && (
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  تا تاریخ:
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setShowConflictWarning(false);
                  }}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 text-center font-mono focus:outline-none focus:border-amber-600"
                />
                <div className="text-[10px] text-slate-400 mt-1">
                  {formatPersianDate(endDate, 'short')}
                </div>
              </div>
            )}
          </div>

          {/* Times (if hourly) */}
          {type === 'hourly' && (
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/70">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  از ساعت:
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    setShowConflictWarning(false);
                  }}
                  className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 text-center font-mono focus:outline-none focus:border-amber-600"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  تا ساعت:
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    setShowConflictWarning(false);
                  }}
                  className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 text-center font-mono focus:outline-none focus:border-amber-600"
                />
              </div>
            </div>
          )}

          {/* Reason */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 block">
              علت مسدودی / توضیحات مرخصی:
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="مثال: شرکت در کنگره پزشکی، مرخصی استعلاجی، ..."
              className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-amber-600"
            />
          </div>

          {/* CRITICAL SAFETY CONFLICT WARNING */}
          {showConflictWarning && conflictAppointments.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 space-y-2 animate-in fade-in duration-150">
              <div className="flex items-center gap-2 text-xs font-black text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  هشدار مهم: در بازه انتخابی شما، {toPersianDigits(conflictAppointments.length)} نوبت رزرو شده بیمار وجود دارد!
                </span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                طبق قوانین سامانه، مسدودسازی زمان نباید باعث حذف ناخواسته نوبت‌های قبلی شود. این نوبت‌ها در سیستم حفظ می‌شوند ولی زمان‌های آزاد دیگر در این بازه مسدود خواهند شد.
              </p>
              <div className="space-y-1 max-h-28 overflow-y-auto pt-1">
                {conflictAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="p-2 rounded-lg bg-white/80 border border-amber-200 text-[11px] flex items-center justify-between"
                  >
                    <span className="font-bold text-slate-900">{apt.patientName}</span>
                    <span className="text-slate-600">
                      {apt.dateFormatted} ساعت {toPersianDigits(apt.startTime)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`h-10 px-5 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs ${
                showConflictWarning ? 'bg-amber-700 hover:bg-amber-800' : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? 'در حال ثبت...'
                  : showConflictWarning
                  ? 'تأیید مسدودی (با حفظ نوبت‌ها)'
                  : 'ثبت و مسدودسازی زمان'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
