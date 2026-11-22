import React, { useState } from 'react';
import {
  X,
  Plus,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Video,
  Phone,
  Building2,
  MessageSquare,
  Award,
  CalendarDays,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { toPersianDigits } from '../../../utils/formatters';
import {
  toISODateString,
  formatPersianDate,
  addDays,
  timeToMinutes,
  minutesToTime,
} from '../../../utils/jalaliDate';
import { AppointmentService, DEFAULT_VISIT_TYPES } from '../../../services/appointmentService';

export default function SetNewSlotsModal({
  doctorId = 'doc-001',
  isOpen,
  onClose,
  onSlotsCreated,
  onSwitchToWeeklySchedule,
}) {
  if (!isOpen) return null;

  const todayIso = toISODateString(new Date());

  const [activeTab, setActiveTab] = useState('manual'); // 'manual' | 'batch'
  // Manual Slot Fields
  const [date, setDate] = useState(todayIso);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('10:30');
  const [visitType, setVisitType] = useState('video');
  const [capacity, setCapacity] = useState(1);
  const [durationMinutes, setDurationMinutes] = useState(30);

  // Batch Generation Fields
  const [batchWeeks, setBatchWeeks] = useState(4);
  const [batchStartDate, setBatchStartDate] = useState(todayIso);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const visitTypes = AppointmentService.getVisitTypes(doctorId);

  const handleVisitTypeChange = (typeId) => {
    setVisitType(typeId);
    const found = visitTypes.find((v) => v.id === typeId);
    if (found) {
      setDurationMinutes(found.durationMinutes);
      const startMins = timeToMinutes(startTime);
      setEndTime(minutesToTime(startMins + found.durationMinutes));
    }
  };

  const handleStartTimeChange = (val) => {
    setStartTime(val);
    const startMins = timeToMinutes(val);
    setEndTime(minutesToTime(startMins + durationMinutes));
    setErrorMessage('');
  };

  const handleDurationChange = (mins) => {
    setDurationMinutes(mins);
    const startMins = timeToMinutes(startTime);
    setEndTime(minutesToTime(startMins + mins));
  };

  // Submit manual slot
  const handleManualSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
      setErrorMessage('ساعت شروع باید حتماً قبل از ساعت پایان باشد.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = AppointmentService.addManualSlot({
        doctorId,
        date,
        startTime,
        endTime,
        type: visitType,
      });

      if (res.success) {
        setSuccessMessage('زمان آزاد با موفقیت در سامانه ثبت و جهت رزرو فعال شد.');
        setTimeout(() => {
          onSlotsCreated();
          onClose();
        }, 1200);
      } else {
        setErrorMessage(res.error || 'خطا در ثبت زمان آزاد.');
      }
    } catch {
      setErrorMessage('خطایی رخ داد.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit batch slot generation
  const handleBatchSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      const res = AppointmentService.generateSlotsFromSchedule(doctorId, batchStartDate, batchWeeks);
      setSuccessMessage(
        `تعداد ${toPersianDigits(res.count)} زمان آزاد جدید بر اساس برنامه هفتگی برای ${toPersianDigits(batchWeeks)} هفته آینده با موفقیت ایجاد گردید.`
      );
      setTimeout(() => {
        onSlotsCreated();
        onClose();
      }, 1500);
    } catch {
      setErrorMessage('خطا در تولید خودکار زمان‌های آزاد.');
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
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center font-bold">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                تنظیم ساعات خالی جدید
              </h3>
              <p className="text-xs text-slate-500">
                ایجاد زمان‌های آزاد پذیرش بیمار به صورت دستی یا خودکار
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

        {/* Tab switch */}
        <div className="flex rounded-2xl bg-slate-100/80 p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('manual');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'manual'
                ? 'bg-white text-teal-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>افزودن زمان آزاد دستی</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('batch');
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'batch'
                ? 'bg-white text-teal-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-700" />
            <span>تولید گروهی از برنامه هفتگی</span>
          </button>
        </div>

        {/* Messages */}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* 1. MANUAL FORM */}
        {activeTab === 'manual' ? (
          <form onSubmit={handleManualSubmit} className="space-y-4">
            {/* Date selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-teal-700" />
                <span>تاریخ مشاوره:</span>
              </label>
              <input
                type="date"
                value={date}
                min={todayIso}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrorMessage('');
                }}
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono text-center focus:outline-none focus:border-teal-700"
              />
              <div className="text-[11px] text-teal-800 font-bold mt-1">
                {formatPersianDate(date, 'full')}
              </div>
            </div>

            {/* Visit Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                روش مشاوره موردنظر:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {visitTypes.map((vt) => (
                  <button
                    key={vt.id}
                    type="button"
                    onClick={() => handleVisitTypeChange(vt.id)}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center flex flex-col items-center gap-1 cursor-pointer ${
                      visitType === vt.id
                        ? 'bg-teal-50 border-teal-700 text-teal-900 ring-1 ring-teal-700'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{vt.title}</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      {toPersianDigits(vt.durationMinutes)} دقیقه
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Start and End Times */}
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/70">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  ساعت شروع:
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => handleStartTimeChange(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 font-mono text-center focus:outline-none focus:border-teal-700"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  ساعت پایان:
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 font-mono text-center focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>

            {/* Duration and Capacity */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  مدت زمان نوبت:
                </label>
                <select
                  value={durationMinutes}
                  onChange={(e) => handleDurationChange(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-700"
                >
                  <option value={15}>۱۵ دقیقه</option>
                  <option value={20}>۲۰ دقیقه</option>
                  <option value={30}>۳۰ دقیقه</option>
                  <option value={45}>۴۵ دقیقه</option>
                  <option value={60}>۶۰ دقیقه</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  ظرفیت پذیرش:
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 text-center focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToWeeklySchedule?.();
                }}
                className="text-xs font-bold text-teal-800 hover:text-teal-950 underline cursor-pointer"
              >
                تنظیم برنامه تکرارشونده هفتگی &larr;
              </button>

              <div className="flex items-center gap-2">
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
                  className="h-10 px-5 bg-teal-800 hover:bg-teal-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmitting ? 'در حال ثبت...' : 'ثبت زمان آزاد'}</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* 2. BATCH GENERATOR FORM */
          <form onSubmit={handleBatchSubmit} className="space-y-4">
            <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-xs text-teal-950 space-y-2">
              <div className="font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-700" />
                <span>محاسبه و تولید خودکار زمان‌های خالی:</span>
              </div>
              <p className="text-[11px] text-teal-800 leading-relaxed">
                سیستم با بررسی برنامه کاری هفتگی، استراحت‌ها و مدت زمان‌های مشاوره، تمام اسلات‌های خالی قابل رزرو را به صورت خودکار محاسبه کرده و بدون آسیب رساندن به رزروهای قبلی در تقویم ثبت می‌نماید.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">
                تولید زمان‌های آزاد از تاریخ:
              </label>
              <input
                type="date"
                value={batchStartDate}
                min={todayIso}
                onChange={(e) => setBatchStartDate(e.target.value)}
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono text-center focus:outline-none focus:border-teal-700"
              />
              <div className="text-[11px] text-teal-800 font-bold mt-1">
                {formatPersianDate(batchStartDate, 'full')}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                بازه زمانی تکرار برنامه:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { weeks: 2, label: '۲ هفته آینده' },
                  { weeks: 4, label: '۴ هفته آینده (۱ ماه)' },
                  { weeks: 8, label: '۸ هفته آینده (۲ ماه)' },
                ].map((opt) => (
                  <button
                    key={opt.weeks}
                    type="button"
                    onClick={() => setBatchWeeks(opt.weeks)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                      batchWeeks === opt.weeks
                        ? 'bg-teal-800 text-white border-teal-800 shadow-xs'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToWeeklySchedule?.();
                }}
                className="text-xs font-bold text-teal-800 hover:text-teal-950 underline cursor-pointer"
              >
                مشاهده یا تغییر برنامه هفتگی &larr;
              </button>

              <div className="flex items-center gap-2">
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
                  className="h-10 px-5 bg-teal-800 hover:bg-teal-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Zap className="w-4 h-4" />
                  <span>{isSubmitting ? 'در حال تولید...' : 'محاسبه و ثبت نوبت‌ها'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
