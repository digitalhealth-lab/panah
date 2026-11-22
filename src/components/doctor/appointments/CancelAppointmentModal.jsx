import React, { useState } from 'react';
import { X, AlertTriangle, XCircle } from 'lucide-react';
import { toPersianDigits } from '../../../utils/formatters';
import { AppointmentService } from '../../../services/appointmentService';

export default function CancelAppointmentModal({
  appointment,
  isOpen,
  onClose,
  onCancelled,
}) {
  if (!isOpen || !appointment) return null;

  const PRESET_REASONS = [
    'درخواست لغو توسط بیمار یا همراه ایشان',
    'عدم حضور پزشک به دلیل شرایط اضطراری پزشکی',
    'تداخل زمانی پیش‌بینی‌نشده با عمل جراحی یا بیمارستان',
    'نیاز بیمار به مراجعه حضوری اورژانسی به مراکز درمانی',
    'عدم امکان ارتباط اینترنتی یا مخابراتی مناسب',
  ];

  const [selectedPreset, setSelectedPreset] = useState(PRESET_REASONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalReason = customReason.trim() ? customReason.trim() : selectedPreset;

    if (!finalReason) {
      setErrorMessage('لطفاً دلیل لغو نوبت را مشخص فرمایید.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const success = AppointmentService.updateAppointmentStatus(
        appointment.id,
        'cancelled',
        { cancelReason: finalReason }
      );

      if (success) {
        onCancelled();
        onClose();
      } else {
        setErrorMessage('خطا در لغو نوبت.');
      }
    } catch {
      setErrorMessage('خطایی رخ داد.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto font-rokh text-slate-900">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative space-y-5 animate-in fade-in zoom-in-95 duration-150 my-8 text-right">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">لغو نوبت بیمار</h3>
              <p className="text-xs text-slate-500">
                {appointment.patientName} ({toPersianDigits(appointment.patientAge)} ساله)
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

        {/* Info notice */}
        <div className="p-3.5 bg-rose-50/70 border border-rose-200/80 rounded-2xl text-xs text-rose-800 space-y-1">
          <div className="font-bold">آیا از لغو این نوبت اطمینان دارید؟</div>
          <div className="text-rose-700 text-[11px] leading-relaxed">
            با تأیید این عمل، نوبت لغو شده و وضعیت آن در سیستم و پنل بیمار به «لغو شده» تغییر خواهد یافت و ساعت خالی جهت رزرو مجدد آزاد می‌گردد.
          </div>
        </div>

        {errorMessage && (
          <div className="p-2.5 bg-rose-100 text-rose-900 rounded-xl text-xs font-bold">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">
              انتخاب علت لغو نوبت:
            </label>
            <div className="space-y-1.5">
              {PRESET_REASONS.map((reason, idx) => (
                <label
                  key={idx}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                    selectedPreset === reason && !customReason.trim()
                      ? 'bg-rose-50/60 border-rose-300 text-rose-950 font-bold'
                      : 'bg-slate-50/50 hover:bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="cancel_reason"
                    checked={selectedPreset === reason && !customReason.trim()}
                    onChange={() => {
                      setSelectedPreset(reason);
                      setCustomReason('');
                    }}
                    className="mt-0.5 text-rose-700 focus:ring-rose-600"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              توضیحات تکمیلی یا علت دلخواه (اختیاری):
            </label>
            <textarea
              rows={2}
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="در صورت تمایل توضیح بیشتری درج نمایید..."
              className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-rose-600"
            />
          </div>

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
              className="h-10 px-5 bg-rose-700 hover:bg-rose-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <XCircle className="w-4 h-4" />
              <span>{isSubmitting ? 'در حال لغو...' : 'تأیید لغو نوبت'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
