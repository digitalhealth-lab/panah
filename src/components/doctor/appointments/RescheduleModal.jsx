import React, { useState, useMemo } from 'react';
import { X, Calendar, Clock, AlertCircle, CheckCircle2, RotateCcw, ArrowRight } from 'lucide-react';
import { toPersianDigits } from '../../../utils/formatters';
import {
  toISODateString,
  formatPersianDate,
  addDays,
  minutesToTime,
  timeToMinutes,
} from '../../../utils/jalaliDate';
import { AppointmentService } from '../../../services/appointmentService';

export default function RescheduleModal({
  appointment,
  isOpen,
  onClose,
  onRescheduled,
}) {
  if (!isOpen || !appointment) return null;

  // Generate next 10 selectable days
  const selectableDays = useMemo(() => {
    const list = [];
    const base = new Date();
    for (let i = 0; i < 12; i++) {
      const d = addDays(base, i);
      const iso = toISODateString(d);
      list.push({
        dateStr: iso,
        label: i === 0 ? 'امروز' : i === 1 ? 'فردا' : formatPersianDate(iso, 'short'),
        fullDate: formatPersianDate(iso, 'full'),
      });
    }
    return list;
  }, []);

  const [selectedDate, setSelectedDate] = useState(selectableDays[1]?.dateStr || selectableDays[0]?.dateStr);
  const [selectedStartTime, setSelectedStartTime] = useState('10:00');
  const [selectedEndTime, setSelectedEndTime] = useState('10:30');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch available slots for the selected date
  const availableSlotsForDate = useMemo(() => {
    const all = AppointmentService.getAvailableSlots(appointment.doctorId, selectedDate);
    return all.filter((s) => !s.isBooked && !s.isBlocked);
  }, [appointment.doctorId, selectedDate]);

  const handleSlotSelect = (slot) => {
    setSelectedStartTime(slot.startTime);
    setSelectedEndTime(slot.endTime);
    setErrorMessage('');
  };

  const handleCustomStartTimeChange = (val) => {
    setSelectedStartTime(val);
    const startMins = timeToMinutes(val);
    setSelectedEndTime(minutesToTime(startMins + 30));
    setErrorMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const res = AppointmentService.rescheduleAppointment(
        appointment.id,
        selectedDate,
        selectedStartTime,
        selectedEndTime
      );

      if (res.success) {
        onRescheduled();
        onClose();
      } else {
        setErrorMessage(res.error || 'خطا در تغییر زمان نوبت.');
      }
    } catch (err) {
      setErrorMessage('خطایی رخ داد. لطفا مجددا تلاش فرمایید.');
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
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                تغییر زمان مشاوره (Reschedule)
              </h3>
              <p className="text-xs text-slate-500">
                بیمار: <span className="font-bold text-slate-800">{appointment.patientName}</span>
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

        {/* Current Info */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-xs text-slate-600 flex items-center justify-between">
          <span>زمان فعلی نوبت:</span>
          <span className="font-bold text-slate-800">
            {appointment.dateFormatted} - ساعت {toPersianDigits(appointment.startTime)}
          </span>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-teal-700" />
              <span>انتخاب تاریخ جدید:</span>
            </label>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {selectableDays.map((item) => {
                const isSelected = selectedDate === item.dateStr;
                return (
                  <button
                    key={item.dateStr}
                    type="button"
                    onClick={() => {
                      setSelectedDate(item.dateStr);
                      setErrorMessage('');
                    }}
                    className={`py-2 px-2 rounded-xl text-xs font-bold text-center border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-teal-800 text-white border-teal-800 shadow-xs'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <div>{item.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Available Slots on Selected Date */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-700" />
                <span>زمان‌های آزاد موجود در این تاریخ:</span>
              </span>
              <span className="text-[11px] text-slate-400">
                {toPersianDigits(availableSlotsForDate.length)} ساعت خالی
              </span>
            </label>

            {availableSlotsForDate.length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-36 overflow-y-auto p-1">
                {availableSlotsForDate.map((slot) => {
                  const isSelected =
                    selectedStartTime === slot.startTime && selectedEndTime === slot.endTime;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => handleSlotSelect(slot)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                        isSelected
                          ? 'bg-teal-50 border-teal-600 text-teal-900 ring-2 ring-teal-600'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span>{toPersianDigits(slot.startTime)}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        الی {toPersianDigits(slot.endTime)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-800 text-center">
                زمان آزادی بر اساس برنامه هفتگی یافت نشد. می‌توانید ساعت دلخواه زیر را تنظیم فرمایید:
              </div>
            )}
          </div>

          {/* Custom Time Input */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                ساعت شروع نوبت:
              </label>
              <input
                type="time"
                value={selectedStartTime}
                onChange={(e) => handleCustomStartTimeChange(e.target.value)}
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 text-center font-mono focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                ساعت پایان نوبت:
              </label>
              <input
                type="time"
                value={selectedEndTime}
                onChange={(e) => setSelectedEndTime(e.target.value)}
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 text-center font-mono focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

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
              className="h-10 px-5 bg-teal-800 hover:bg-teal-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'در حال ثبت...' : 'تأیید و جابه‌جایی نوبت'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
