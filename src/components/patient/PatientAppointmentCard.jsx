import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import {
  getAppointmentMeetingDetails,
  subscribeToMeetingUpdates,
  getDoctorJitsiRoomUrl,
} from '../../utils/meetingService';

/**
 * PatientAppointmentCard Component
 * Accessible, high-contrast appointment card tailored for elderly patients.
 * 
 * Behavior:
 * - Default: Instant, unified Jitsi room generated based on Doctor ID (exact same room for both parties).
 * - Google Meet: If doctor generates & registers a Google Meet link, it is immediately synchronized here.
 */
export default function PatientAppointmentCard({ appointment }) {
  if (!appointment) return null;

  const [details, setDetails] = useState(() =>
    getAppointmentMeetingDetails(appointment)
  );
  const [copied, setCopied] = useState(false);

  // Real-time synchronization when Doctor registers a Google Meet link
  useEffect(() => {
    const handleUpdate = () => {
      setDetails(getAppointmentMeetingDetails(appointment));
    };

    const unsubscribe = subscribeToMeetingUpdates(handleUpdate);
    return unsubscribe;
  }, [appointment]);

  const isInProgress = appointment.status === 'in-progress';
  const isUpcoming = appointment.status === 'upcoming';
  const isCompleted = appointment.status === 'completed';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(details.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isGoogleMeet = details.isGoogleMeet;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.04)] font-rokh text-slate-900 transition-all">
      {/* Top Header Strip with Status Badge */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-5 h-5 text-emerald-700" />
          <span className="text-sm font-bold text-slate-800">{appointment.date}</span>
        </div>

        <div>
          {isInProgress && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>پزشک در اتاق ویزیت آنلاین است</span>
            </span>
          )}
          {isUpcoming && (
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200/80">
              نوبت رزرو قطعی
            </span>
          )}
          {isCompleted && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>ویزیت انجام شد</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Doctor & Appointment Information */}
      <div className="py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src={appointment.doctorAvatar}
            alt={appointment.doctorName}
            className="w-16 h-16 rounded-2xl object-cover border border-emerald-100 shadow-2xs shrink-0"
          />
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              {appointment.doctorName}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {appointment.doctorSpecialty} • کد نظام پزشکی: {appointment.doctorMedicalCode}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                <span>ساعت {appointment.time}</span>
              </span>
              <span className="text-slate-500 font-medium">
                علت مراجعه: {appointment.reason}
              </span>
            </div>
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
              title="ورود به جلسه ویزیت تصویری مشترک"
            >
              <Video className="w-5 h-5 shrink-0" />
              <span className="text-sm font-black tracking-wide">
                {isGoogleMeet ? 'ورود به جلسه Google Meet پزشک' : 'ورود به جلسه ویزیت تصویری'}
              </span>
              <ExternalLink className="w-4 h-4 text-emerald-200 shrink-0" />
            </a>
          ) : isUpcoming ? (
            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
              <span className="text-xs text-slate-500 text-center sm:text-right font-medium">
                لینک جلسه ۱۵ دقیقه قبل از ویزیت فعال می‌شود
              </span>
              <a
                href={details.link}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-slate-200 w-full sm:w-auto cursor-pointer"
              >
                <Video className="w-4 h-4 text-slate-500" />
                <span>تست اتاق ویزیت تصویری</span>
              </a>
            </div>
          ) : (
            <button
              type="button"
              className="h-11 px-5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-slate-200/80 w-full md:w-auto cursor-pointer"
            >
              <span>مشاهده خلاصه نسخه و داروهای تجویز شده</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {/* Quick Meet Options: Copy Link */}
          {!isCompleted && (
            <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1">
              <button
                type="button"
                onClick={handleCopyLink}
                className="hover:text-emerald-800 transition-colors flex items-center gap-1 cursor-pointer font-medium"
                title="کپی لینک اختصاصی و مشترک این جلسه"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'لینک مشترک کپی شد' : 'کپی لینک جلسه'}</span>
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
    </div>
  );
}
