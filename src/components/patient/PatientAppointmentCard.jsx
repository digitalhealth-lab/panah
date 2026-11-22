import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Video,
  Calendar,
  Clock,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Ban,
  AlertTriangle,
  X,
  Loader2,
  Pill,
} from 'lucide-react';
import {
  getAppointmentMeetingDetails,
  subscribeToMeetingUpdates,
  getDoctorJitsiRoomUrl,
} from '../../utils/meetingService';
import { AppointmentService } from '../../services/appointmentService';

/**
 * PatientAppointmentCard Component
 * Accessible, high-contrast appointment card tailored for elderly patients.
 * 
 * Behavior:
 * - Default: Instant, unified Jitsi room generated based on Doctor ID (exact same room for both parties).
 * - Google Meet: If doctor generates & registers a Google Meet link, it is immediately synchronized here.
 * - Allows patient cancellation with confirmation and optional reason.
 */
export default function PatientAppointmentCard({ appointment, onCancelled }) {
  if (!appointment) return null;

  const router = useRouter();

  const handleViewPrescription = (e) => {
    if (e) e.stopPropagation();
    const params = new URLSearchParams();
    if (appointment.doctorId) {
      params.set('doctorId', appointment.doctorId);
    }
    if (appointment.id) {
      params.set('appointmentId', appointment.id);
    }
    if (appointment.doctorName) {
      params.set('doctorName', appointment.doctorName);
    }
    const query = params.toString();
    router.push(`/patient/medications${query ? `?${query}` : ''}`);
  };

  const [details, setDetails] = useState(() =>
    getAppointmentMeetingDetails(appointment)
  );
  const [copied, setCopied] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('تغییر در برنامه روزانه');
  const [customReason, setCustomReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  // Real-time synchronization when Doctor registers a Google Meet link
  useEffect(() => {
    const handleUpdate = () => {
      setDetails(getAppointmentMeetingDetails(appointment));
    };

    const unsubscribe = subscribeToMeetingUpdates(handleUpdate);
    return unsubscribe;
  }, [appointment?.id, appointment?.meetLink, appointment?.meetingLink, appointment?.doctorId]);

  const isInProgress =
    appointment.status === 'in-progress' ||
    appointment.status === 'in_progress' ||
    appointment.status === 'in_waiting';
  const isUpcoming =
    appointment.status === 'upcoming' ||
    appointment.status === 'confirmed' ||
    appointment.status === 'pending_confirmation';
  const isCompleted = appointment.status === 'completed';
  const isCancelled = appointment.status === 'cancelled';

  const dateDisplay = appointment.dateFormatted || appointment.date || appointment.appointmentDate || '';
  const timeDisplay = appointment.time || appointment.startTime || '';
  const avatarDisplay =
    appointment.doctorAvatar ||
    '/panah/doctors/woman1.png';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(details.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isGoogleMeet = details.isGoogleMeet;

  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    const finalReason =
      cancelReason === 'سایر'
        ? (customReason.trim() || 'لغو توسط بیمار')
        : cancelReason;

    try {
      AppointmentService.updateAppointmentStatus(appointment.id, 'cancelled', {
        cancelReason: finalReason,
      });
      if (onCancelled) {
        onCancelled(appointment.id);
      }
      setIsCancelModalOpen(false);
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.04)] font-rokh text-slate-900 transition-all">
      {/* Top Header Strip with Status Badge */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-5 h-5 text-emerald-700" />
          <span className="text-sm font-bold text-slate-800">{dateDisplay}</span>
        </div>

        <div>
          {isInProgress && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>پزشک در اتاق مشاوره آنلاین است</span>
            </span>
          )}
          {isUpcoming && (
            <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold border border-teal-200/80">
              نوبت رزرو قطعی
            </span>
          )}
          {isCompleted && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>مشاوره انجام شد</span>
            </span>
          )}
          {isCancelled && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
              <span>نوبت لغو شده</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Doctor & Appointment Information */}
      <div className="py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src={avatarDisplay}
            alt={appointment.doctorName}
            className="w-16 h-16 rounded-2xl object-cover border border-emerald-100 shadow-2xs shrink-0"
          />
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              {appointment.doctorName}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {appointment.doctorSpecialty} • {appointment.typeTitle || 'مشاوره تصویری'}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                <span>ساعت {timeDisplay}</span>
              </span>
              <span className="text-slate-500 font-medium">
                علت مراجعه: {appointment.reason}
              </span>
            </div>
            {appointment.cancelReason && (
              <div className="mt-2 text-xs text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-100">
                علت لغو: {appointment.cancelReason}
              </div>
            )}
            {appointment.rescheduledFrom && (
              <div className="mt-2 text-xs text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200">
                زمان قبلی: {appointment.rescheduledFrom.date} ساعت {appointment.rescheduledFrom.startTime}
              </div>
            )}
          </div>
        </div>

        {/* Primary Action Button (Target = _blank for seamless video room entry) */}
        <div className="w-full md:w-auto shrink-0 flex flex-col items-center md:items-end gap-2.5">
          {isInProgress ? (
            <a
              href={details.link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-7 h-12 sm:h-14 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-900/20 active:scale-[0.98] transition-all cursor-pointer ring-4 ring-emerald-500/20 animate-pulse"
              title="ورود به جلسه مشاوره تصویری مشترک"
            >
              <Video className="w-5 h-5 shrink-0" />
              <span className="text-sm font-black tracking-wide">
                {isGoogleMeet ? 'ورود به جلسه Google Meet پزشک' : 'ورود به جلسه مشاوره تصویری'}
              </span>
              <ExternalLink className="w-4 h-4 text-emerald-200 shrink-0" />
            </a>
          ) : isUpcoming ? (
            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
              <span className="text-xs text-slate-500 text-center sm:text-right font-medium">
                لینک جلسه ۱۵ دقیقه قبل از مشاوره فعال می‌شود
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <a
                  href={details.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-slate-200 flex-1 sm:flex-none cursor-pointer"
                >
                  <Video className="w-4 h-4 text-slate-500" />
                  <span>تست اتاق</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(true)}
                  className="h-11 px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer flex-1 sm:flex-none"
                  title="لغو این نوبت"
                >
                  <Ban className="w-4 h-4 text-rose-600" />
                  <span>لغو نوبت</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleViewPrescription}
              className="h-11 px-5 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-slate-200/80 hover:border-emerald-200 w-full md:w-auto cursor-pointer"
            >
              <Pill className="w-4 h-4 text-emerald-700" />
              <span>مشاهده خلاصه نسخه و داروهای تجویز شده</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {/* Quick Meet Options: Copy Link */}
          {!isCompleted && !isCancelled && (
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500 mt-1">
              <button
                type="button"
                onClick={handleCopyLink}
                className="hover:text-emerald-800 transition-colors flex items-center gap-1 cursor-pointer font-medium"
                title="کپی لینک اختصاصی و مشترک این جلسه"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'لینک مشترک کپی شد' : 'کپی لینک جلسه'}</span>
              </button>

              <span className="text-slate-300">•</span>

              <button
                type="button"
                onClick={handleViewPrescription}
                className="hover:text-emerald-800 transition-colors flex items-center gap-1 cursor-pointer font-medium text-slate-600"
                title="مشاهده نسخه و داروهای تجویز شده توسط این پزشک"
              >
                <Pill className="w-3.5 h-3.5 text-emerald-600" />
                <span>مشاهده خلاصه نسخه و داروها</span>
                <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Synchronized Status Notification */}
      {isInProgress && (
        <div className="mt-2 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-600 gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            {isGoogleMeet ? (
              <span className="text-teal-800 font-bold">
                پزشک لینک اختصاصی Google Meet را فعال کرد. ورود هر دو طرف به یک جلسه واحد تضمین شده است.
              </span>
            ) : (
              <span className="text-slate-600">
                اتاق تصویری پیش‌فرض پناه (Jitsi بر پایه کد پزشک: {details.doctorId}) فعال است و نیازی به حساب گوگل ندارد.
              </span>
            )}
          </div>

          <div className="text-[11px] font-mono text-slate-400">
            {details.roomName}
          </div>
        </div>
      )}

      {/* Elderly-Accessible Cancellation Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full border border-slate-100 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h4 id="cancel-modal-title" className="text-lg font-black text-slate-900">
                    لغو نوبت مشاوره
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    با لغو نوبت، زمان انتخابی برای سایر مراجعین آزاد خواهد شد.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="w-9 h-9 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="بستن پنجره"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
              <div className="font-bold text-slate-800">
                مشخصات نوبت: {appointment.doctorName} ({appointment.doctorSpecialty})
              </div>
              <div className="text-slate-600">
                تاریخ و زمان: {dateDisplay} - ساعت {timeDisplay}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                علت لغو نوبت را انتخاب فرمایید (اختیاری):
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  'تغییر در برنامه روزانه',
                  'بهبود علائم و برطرف شدن مشکل',
                  'مراجعه حضوری به درمانگاه',
                  'سایر',
                ].map((reasonOption) => (
                  <button
                    key={reasonOption}
                    type="button"
                    onClick={() => setCancelReason(reasonOption)}
                    className={`h-11 px-3.5 rounded-xl text-xs font-bold text-right border transition-all cursor-pointer flex items-center justify-between ${
                      cancelReason === reasonOption
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900 shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{reasonOption}</span>
                    {cancelReason === reasonOption && (
                      <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {cancelReason === 'سایر' && (
                <textarea
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="لطفاً علت لغو نوبت را به صورت مختصر بنویسید..."
                  className="w-full mt-2 p-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-800 resize-none h-20"
                />
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className="w-full sm:flex-1 h-12 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-sm shadow-rose-600/20"
              >
                {isCancelling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>در حال لغو نوبت...</span>
                  </>
                ) : (
                  <>
                    <Ban className="w-4 h-4" />
                    <span>بله، نوبت را لغو کن</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                disabled={isCancelling}
                className="w-full sm:w-auto px-5 h-12 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                <span>انصراف و حفظ نوبت</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
