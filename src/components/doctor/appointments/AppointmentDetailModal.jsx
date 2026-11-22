import React, { useState } from 'react';
import {
  X,
  User,
  Clock,
  Calendar,
  Phone,
  Video,
  Building2,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  XCircle,
  RotateCcw,
  ExternalLink,
  Edit3,
  Copy,
  Check,
  Award,
} from 'lucide-react';
import { toPersianDigits, formatPrice } from '../../../utils/formatters';
import {
  getAppointmentMeetingDetails,
  setAppointmentMeetingLink,
} from '../../../utils/meetingService';

export default function AppointmentDetailModal({
  appointment,
  isOpen,
  onClose,
  onStatusChange,
  onRescheduleClick,
  onCancelClick,
}) {
  if (!isOpen || !appointment) return null;

  const [details, setDetails] = useState(() =>
    getAppointmentMeetingDetails(appointment)
  );
  const [isEditingMeet, setIsEditingMeet] = useState(false);
  const [meetInput, setMeetInput] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(details.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveMeet = (e) => {
    e.preventDefault();
    if (meetInput.trim()) {
      setAppointmentMeetingLink(appointment.id, meetInput.trim(), appointment.doctorId);
      setDetails(getAppointmentMeetingDetails(appointment));
      setIsEditingMeet(false);
      setMeetInput('');
    }
  };

  const handleResetToJitsi = () => {
    setAppointmentMeetingLink(appointment.id, '', appointment.doctorId);
    setDetails(getAppointmentMeetingDetails(appointment));
    setIsEditingMeet(false);
    setMeetInput('');
  };

  const statusConfig = {
    pending_confirmation: {
      label: 'در انتظار تأیید',
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      dot: 'bg-amber-500',
    },
    confirmed: {
      label: 'تأیید شده',
      bg: 'bg-teal-50 text-teal-800 border-teal-200',
      dot: 'bg-teal-500',
    },
    in_waiting: {
      label: 'در حال انتظار',
      bg: 'bg-sky-50 text-sky-800 border-sky-200',
      dot: 'bg-sky-500 animate-pulse',
    },
    in_progress: {
      label: 'در حال انجام',
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      dot: 'bg-emerald-500 animate-pulse',
    },
    completed: {
      label: 'انجام شده',
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      dot: 'bg-slate-400',
    },
    cancelled: {
      label: 'لغو شده',
      bg: 'bg-rose-50 text-rose-800 border-rose-200',
      dot: 'bg-rose-500',
    },
    no_show: {
      label: 'عدم مراجعه',
      bg: 'bg-orange-50 text-orange-800 border-orange-200',
      dot: 'bg-orange-500',
    },
  };

  const currentStatus = statusConfig[appointment.status] || statusConfig.confirmed;

  const getTypeIcon = (type) => {
    switch (type) {
      case 'in_person':
        return <Building2 className="w-4 h-4 text-sky-700" />;
      case 'phone':
        return <Phone className="w-4 h-4 text-emerald-700" />;
      case 'text':
        return <MessageSquare className="w-4 h-4 text-violet-700" />;
      case 'vip':
        return <Award className="w-4 h-4 text-amber-700" />;
      case 'video':
      default:
        return <Video className="w-4 h-4 text-teal-700" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto font-rokh text-slate-900">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative space-y-6 animate-in fade-in zoom-in-95 duration-150 my-8 text-right">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center font-bold">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                جزئیات و مدیریت نوبت
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                کد رهگیری: <span className="font-mono text-slate-600">{appointment.id}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Patient Info Card */}
        <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-100 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-slate-900">
                {appointment.patientName}
              </span>
              <span className="text-xs text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                {toPersianDigits(appointment.patientAge)} ساله
              </span>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${currentStatus.bg}`}
            >
              <span className={`w-2 h-2 rounded-full ${currentStatus.dot}`} />
              <span>{currentStatus.label}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-2 border-t border-slate-200/50">
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>تلفن تماس:</span>
              <span className="font-bold text-slate-800 font-mono" dir="ltr">
                {appointment.patientPhone}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>تاریخ مشاوره:</span>
              <span className="font-bold text-slate-800">{appointment.dateFormatted}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>ساعت مشاوره:</span>
              <span className="font-bold text-slate-800">
                {toPersianDigits(appointment.startTime)} الی {toPersianDigits(appointment.endTime)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {getTypeIcon(appointment.type)}
              <span>نوع مشاوره:</span>
              <span className="font-bold text-slate-800">{appointment.typeTitle}</span>
            </div>
          </div>

          {appointment.rescheduledFrom && (
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-800 text-xs border border-amber-200/80 flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>
                این نوبت جابه‌جا شده است (زمان قبلی: {appointment.rescheduledFrom.date} ساعت{' '}
                {appointment.rescheduledFrom.startTime}).
              </span>
            </div>
          )}

          {appointment.cancelReason && (
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-800 text-xs border border-rose-200/80 flex items-center gap-1.5">
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span>علت لغو نوبت: {appointment.cancelReason}</span>
            </div>
          )}
        </div>

        {/* Reason for visit */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">شرح علت مراجعه بیمار:</label>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700 leading-relaxed">
            {appointment.reason || 'بدون توضیح ثبت شده.'}
          </div>
        </div>

        {/* Meeting Link Section (For Video Appointments) */}
        {appointment.type === 'video' && appointment.status !== 'cancelled' && (
          <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200/70 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-teal-900">
              <span className="flex items-center gap-1.5">
                <Video className="w-4 h-4 text-teal-700" />
                <span>لینک جلسه مشاوره آنلاین:</span>
              </span>
              <span className="text-[11px] text-teal-700">
                {details.isGoogleMeet ? 'گوگل میت هماهنگ‌شده' : 'اتاق اختصاصی Jitsi'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2">
              <a
                href={details.link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto flex-1 h-10 px-4 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs"
              >
                <Video className="w-4 h-4" />
                <span>ورود به اتاق مشاوره</span>
                <ExternalLink className="w-3.5 h-3.5 text-teal-200" />
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className="h-10 px-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'کپی شد' : 'کپی لینک'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMeetInput(details.isGoogleMeet ? details.link : '');
                  setIsEditingMeet(!isEditingMeet);
                }}
                className="h-10 px-3.5 bg-white hover:bg-slate-50 text-teal-800 border border-teal-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{details.isGoogleMeet ? 'تغییر Meet' : 'ثبت Google Meet'}</span>
              </button>
            </div>

            {/* Meet Edit Form */}
            {isEditingMeet && (
              <form onSubmit={handleSaveMeet} className="p-3 bg-white rounded-xl border border-teal-200 space-y-2 mt-2">
                <div className="text-[11px] text-slate-500">لینک جلسه اختصاصی Google Meet را وارد نمایید:</div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={meetInput}
                    onChange={(e) => setMeetInput(e.target.value)}
                    placeholder="https://meet.google.com/xxx-yyyy-zzz"
                    dir="ltr"
                    className="flex-1 h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none focus:border-teal-700"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3 bg-teal-800 hover:bg-teal-900 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    ذخیره
                  </button>
                  {details.isGoogleMeet && (
                    <button
                      type="button"
                      onClick={handleResetToJitsi}
                      className="h-9 px-2.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      بازگشت به Jitsi
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        )}

        {/* Status Actions */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="text-xs font-bold text-slate-700">تغییر وضعیت نوبت:</div>
          <div className="flex flex-wrap items-center gap-2">
            {appointment.status === 'pending_confirmation' && (
              <button
                type="button"
                onClick={() => onStatusChange(appointment.id, 'confirmed')}
                className="h-9 px-3.5 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>تأیید نوبت بیمار</span>
              </button>
            )}

            {appointment.status !== 'in_waiting' && appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => onStatusChange(appointment.id, 'in_waiting')}
                className="h-9 px-3.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>انتقال به اتاق انتظار</span>
              </button>
            )}

            {appointment.status !== 'in_progress' && appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => onStatusChange(appointment.id, 'in_progress')}
                className="h-9 px-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>شروع مشاوره (در حال انجام)</span>
              </button>
            )}

            {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => onStatusChange(appointment.id, 'completed')}
                className="h-9 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>ثبت پایان مشاوره</span>
              </button>
            )}

            {appointment.status !== 'no_show' && appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => onStatusChange(appointment.id, 'no_show')}
                className="h-9 px-3 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-medium transition-colors cursor-pointer"
              >
                <span>ثبت عدم مراجعه</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer Actions (Reschedule & Cancel) */}
        {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onRescheduleClick(appointment)}
              className="h-10 px-4 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>تغییر زمان نوبت (Reschedule)</span>
            </button>

            <button
              type="button"
              onClick={() => onCancelClick(appointment)}
              className="h-10 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>لغو نوبت</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
