import React, { useState, useEffect } from 'react';
import {
  Video,
  Clock,
  User,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Edit3,
  ShieldCheck,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  getAppointmentMeetingDetails,
  setAppointmentMeetingLink,
  subscribeToMeetingUpdates,
  getDoctorJitsiRoomUrl,
} from '../../utils/meetingService';
import { toPersianDigits } from '../../utils/formatters';

/**
 * DoctorAppointmentRow Component
 * High-density B2B appointment row for Doctor schedule & queue.
 * 
 * Features:
 * - Default: Instant unified Jitsi room generated based on Doctor ID.
 * - Google Meet: Doctor can create a Google Meet session, register the link,
 *   and it immediately syncs in real time with the Patient's panel.
 */
export default function DoctorAppointmentRow({ appointment }) {
  if (!appointment) return null;

  const [details, setDetails] = useState(() =>
    getAppointmentMeetingDetails(appointment)
  );
  const [isEditing, setIsEditing] = useState(false);
  const [googleMeetInput, setGoogleMeetInput] = useState('');
  const [copied, setCopied] = useState(false);

  // Real-time synchronization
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
  const timeDisplay = appointment.time || appointment.startTime || '';

  const handleRegisterGoogleMeet = (e) => {
    e.preventDefault();
    if (googleMeetInput.trim()) {
      setAppointmentMeetingLink(appointment.id, googleMeetInput.trim(), appointment.doctorId);
      setDetails(getAppointmentMeetingDetails(appointment));
      setIsEditing(false);
      setGoogleMeetInput('');
    }
  };

  const handleResetToDefaultJitsi = () => {
    setAppointmentMeetingLink(appointment.id, '', appointment.doctorId);
    setDetails(getAppointmentMeetingDetails(appointment));
    setIsEditing(false);
    setGoogleMeetInput('');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(details.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isGoogleMeet = details.isGoogleMeet;

  return (
    <div
      className={`p-4 rounded-2xl border transition-all font-rokh text-slate-900 ${
        isInProgress
          ? 'bg-teal-50/50 border-teal-200/80 shadow-2xs'
          : 'bg-slate-50/60 border-slate-100 hover:bg-slate-50'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Patient Information */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold shrink-0 ${
              isInProgress
                ? 'bg-teal-700 text-white shadow-2xs'
                : 'bg-slate-200/80 text-slate-700'
            }`}
          >
            <User className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900 truncate">
                {appointment.patientName} ({toPersianDigits(appointment.patientAge)} ساله)
              </span>
              {isInProgress && (
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>در حال انتظار</span>
                </span>
              )}
              {isCompleted && (
                <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-semibold">
                  پایان‌یافته
                </span>
              )}
            </div>
            <div className="text-xs text-slate-500 mt-0.5 truncate">
              علت مراجعه: {appointment.reason}
            </div>
          </div>
        </div>

        {/* Appointment Time & Meet Action Buttons */}
        <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
          <div className="text-left sm:text-right">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>ساعت {toPersianDigits(timeDisplay)}</span>
            </div>
            <div className="text-[11px] text-teal-700 font-semibold mt-0.5">
              {appointment.typeTitle}
            </div>
          </div>

          {/* Action CTA */}
          {isCompleted ? (
            <button
              type="button"
              className="h-10 px-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors cursor-pointer"
            >
              مشاهده نسخه
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <a
                href={details.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`h-10 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-xs cursor-pointer ${
                  isInProgress
                    ? 'bg-teal-800 hover:bg-teal-900 text-white'
                    : 'bg-teal-700 hover:bg-teal-800 text-white'
                }`}
                title={isGoogleMeet ? 'ورود به گوگل میت همگام‌شده' : 'ورود به اتاق مشاوره تصویری Jitsi'}
              >
                <Video className="w-4 h-4 shrink-0" />
                <span>
                  {isGoogleMeet ? 'شروع مشاوره (Google Meet)' : 'شروع مشاوره (Jitsi)'}
                </span>
                <ExternalLink className="w-3 h-3 text-teal-200 shrink-0" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setGoogleMeetInput(isGoogleMeet ? details.link : '');
                  setIsEditing(!isEditing);
                }}
                className={`h-10 px-2.5 rounded-xl border transition-colors cursor-pointer text-xs flex items-center gap-1 ${
                  isGoogleMeet
                    ? 'bg-teal-50 border-teal-300 text-teal-800 font-bold'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
                title="ثبت یا ایجاد لینک Google Meet برای این بیمار"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">
                  {isGoogleMeet ? 'تغییر Meet' : 'ثبت Google Meet'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Synchronized status badge for doctor */}
      {!isCompleted && (
        <div className="mt-2.5 pt-2 border-t border-slate-200/50 flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-slate-500 gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-700 shrink-0" />
            <span>
              {isGoogleMeet ? (
                <span className="text-teal-800 font-bold">
                  جلسه روی Google Meet ثبت شد و برای بیمار ارسال گردید.
                </span>
              ) : (
                <span>
                  لینک پیش‌فرض Jitsi بر اساس کد پزشک ({details.doctorId}) فعال است (لینک پزشک و بیمار دقیقاً یکسان است).
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="text-teal-800 hover:text-teal-950 font-bold flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'کپی شد' : 'کپی لینک جلسه'}</span>
            </button>

            {isGoogleMeet && (
              <button
                type="button"
                onClick={handleResetToDefaultJitsi}
                className="text-slate-400 hover:text-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
                title="بازگشت به اتاق پیش‌فرض Jitsi"
              >
                <RotateCcw className="w-3 h-3" />
                <span>بازگشت به Jitsi</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Doctor Google Meet Registration Panel */}
      {isEditing && (
        <form
          onSubmit={handleRegisterGoogleMeet}
          className="mt-3.5 p-4 bg-white rounded-2xl border border-teal-200/80 shadow-xs space-y-3 animate-in fade-in duration-150"
        >
          <div className="flex items-center justify-between text-xs text-slate-700">
            <span className="font-bold flex items-center gap-1.5">
              <Video className="w-4 h-4 text-teal-700" />
              <span>ایجاد و ثبت لینک Google Meet برای بیمار:</span>
            </span>
            <span className="text-[11px] text-slate-400">فرمت: meet.google.com/xxx-yyyy-zzz</span>
          </div>

          <div className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200/60">
            برای ایجاد جلسه در گوگل میت:
            <ol className="list-decimal list-inside space-y-1 mt-1 text-slate-500">
              <li>روی دکمه «ایجاد جلسه در گوگل میت» کلیک کنید تا جلسه در تب جدید باز شود.</li>
              <li>لینک اختصاصی تولیدشده توسط گوگل را کپی کنید.</li>
              <li>لینک را در کادر زیر قرار دهید و دکمه «ثبت و ارسال به بیمار» را بزنید. لینک فوراً در پنل بیمار هم ظاهر خواهد شد.</li>
            </ol>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2">
            <input
              type="text"
              value={googleMeetInput}
              onChange={(e) => setGoogleMeetInput(e.target.value)}
              placeholder="https://meet.google.com/xxx-yyyy-zzz"
              dir="ltr"
              className="flex-1 w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none focus:border-teal-700"
            />
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href="https://meet.google.com/new"
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                title="ایجاد اتاق در گوگل میت"
              >
                <span>ایجاد در گوگل</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              </a>
              <button
                type="submit"
                className="h-10 px-4 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
              >
                ثبت و ارسال به بیمار
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="h-10 px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-medium transition-colors cursor-pointer"
              >
                بستن
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
