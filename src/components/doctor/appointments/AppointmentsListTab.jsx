import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Calendar,
  Clock,
  User,
  Video,
  Phone,
  Building2,
  MessageSquare,
  Award,
  ChevronLeft,
  ChevronDown,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Edit3,
  Copy,
  Check,
  ShieldCheck,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { toPersianDigits, formatPrice } from '../../../utils/formatters';
import {
  getAppointmentMeetingDetails,
  setAppointmentMeetingLink,
} from '../../../utils/meetingService';

export default function AppointmentsListTab({
  appointments = [],
  onOpenDetails,
  onOpenReschedule,
  onOpenCancel,
  onStatusChange,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState('all'); // 'all' | 'today' | 'upcoming' | 'past' | 'cancelled'
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Filtered appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      // Timeframe
      if (timeframe === 'today') {
        const todayStr = new Date().toISOString().slice(0, 10);
        if (apt.date !== todayStr || apt.status === 'cancelled') return false;
      } else if (timeframe === 'upcoming') {
        const todayStr = new Date().toISOString().slice(0, 10);
        if (apt.status === 'cancelled') return false;
        if (apt.date < todayStr) return false;
      } else if (timeframe === 'past') {
        const todayStr = new Date().toISOString().slice(0, 10);
        if (apt.status === 'cancelled') return false;
        if (apt.date >= todayStr && apt.status !== 'completed' && apt.status !== 'no_show') return false;
      } else if (timeframe === 'cancelled') {
        if (apt.status !== 'cancelled') return false;
      }

      // Type
      if (selectedType !== 'all' && apt.type !== selectedType) {
        return false;
      }

      // Status
      if (selectedStatus !== 'all' && apt.status !== selectedStatus) {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesName = apt.patientName?.toLowerCase().includes(q);
        const matchesPhone = apt.patientPhone?.toLowerCase().includes(q);
        const matchesReason = apt.reason?.toLowerCase().includes(q);
        if (!matchesName && !matchesPhone && !matchesReason) return false;
      }

      return true;
    });
  }, [appointments, timeframe, selectedType, selectedStatus, searchQuery]);

  // Counts for KPIs
  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return {
      all: appointments.length,
      today: appointments.filter((a) => a.date === todayStr && a.status !== 'cancelled').length,
      confirmed: appointments.filter((a) => a.status === 'confirmed').length,
      inProgress: appointments.filter((a) => a.status === 'in_progress' || a.status === 'in_waiting').length,
      completed: appointments.filter((a) => a.status === 'completed').length,
      cancelled: appointments.filter((a) => a.status === 'cancelled').length,
    };
  }, [appointments]);

  const resetFilters = () => {
    setSearchQuery('');
    setTimeframe('all');
    setSelectedType('all');
    setSelectedStatus('all');
  };

  return (
    <div className="space-y-5 font-rokh text-slate-900">
      {/* 1. Stat Metric Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'کل نوبت‌ها', val: stats.all, active: timeframe === 'all', id: 'all', color: 'text-slate-800' },
          { label: 'نوبت‌های امروز', val: stats.today, active: timeframe === 'today', id: 'today', color: 'text-teal-800' },
          { label: 'تأیید شده', val: stats.confirmed, active: selectedStatus === 'confirmed', id: 'confirmed', color: 'text-emerald-700' },
          { label: 'در حال مشاوره/انتظار', val: stats.inProgress, active: selectedStatus === 'in_progress', id: 'in_progress', color: 'text-sky-700' },
          { label: 'پایان یافته', val: stats.completed, active: timeframe === 'past', id: 'past', color: 'text-indigo-700' },
          { label: 'لغو شده', val: stats.cancelled, active: timeframe === 'cancelled', id: 'cancelled', color: 'text-rose-700' },
        ].map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              if (item.id === 'all') resetFilters();
              else if (['today', 'past', 'cancelled'].includes(item.id)) setTimeframe(item.id);
              else setSelectedStatus(item.id);
            }}
            className={`p-3 rounded-2xl border text-right transition-all cursor-pointer ${
              item.active
                ? 'bg-teal-50/70 border-teal-300 ring-1 ring-teal-300'
                : 'bg-white hover:bg-slate-50 border-slate-100 shadow-[0_2px_15px_rgba(0,0,0,0.02)]'
            }`}
          >
            <div className="text-[11px] text-slate-400 font-bold">{item.label}</div>
            <div className={`text-xl font-black mt-1 ${item.color}`}>
              {toPersianDigits(item.val)}
            </div>
          </button>
        ))}
      </div>

      {/* 2. Filters & Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جست‌وجوی نام بیمار، شماره تماس یا علت مراجعه..."
              className="w-full h-10 pr-10 pl-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-700"
            />
          </div>

          {/* Timeframe Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { id: 'all', label: 'همه' },
              { id: 'today', label: 'امروز' },
              { id: 'upcoming', label: 'آینده' },
              { id: 'past', label: 'گذشته' },
              { id: 'cancelled', label: 'لغوشده' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTimeframe(tab.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  timeframe === tab.id
                    ? 'bg-teal-800 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary dropdown filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 font-bold ml-2">
            <Filter className="w-3.5 h-3.5" />
            <span>فیلترهای پیشرفته:</span>
          </div>

          {/* Visit Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium focus:outline-none focus:border-teal-700"
          >
            <option value="all">تمام روش‌های مشاوره</option>
            <option value="video">مشاوره تصویری</option>
            <option value="phone">مشاوره تلفنی</option>
            <option value="in_person">مشاوره حضوری مطب</option>
            <option value="text">مشاوره متنی</option>
            <option value="vip">مشاوره ویژه VIP</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium focus:outline-none focus:border-teal-700"
          >
            <option value="all">تمام وضعیت‌ها</option>
            <option value="pending_confirmation">در انتظار تأیید</option>
            <option value="confirmed">تأیید شده</option>
            <option value="in_waiting">در حال انتظار</option>
            <option value="in_progress">در حال انجام</option>
            <option value="completed">انجام شده</option>
            <option value="cancelled">لغو شده</option>
            <option value="no_show">عدم مراجعه</option>
          </select>

          {(searchQuery || timeframe !== 'all' || selectedType !== 'all' || selectedStatus !== 'all') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-rose-600 hover:text-rose-800 font-bold mr-auto cursor-pointer"
            >
              پاک‌سازی فیلترها
            </button>
          )}
        </div>
      </div>

      {/* 3. Appointments List */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs font-bold text-slate-600">
          <span>لیست نوبت‌های بیماران</span>
          <span className="text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full">
            {toPersianDigits(filteredAppointments.length)} نوبت یافت شد
          </span>
        </div>

        {filteredAppointments.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Calendar className="w-7 h-7" />
            </div>
            <div className="text-sm font-bold text-slate-700">هیچ نوبتی با شرایط انتخابی یافت نشد</div>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              می‌توانید فیلترهای جست‌وجو را بازنشانی فرمایید یا با دکمه بالای صفحه نوبت آزاد جدیدی ایجاد نمایید.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              نمایش همه نوبت‌ها
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAppointments.map((apt) => (
              <AppointmentCard
                key={apt.id}
                appointment={apt}
                onOpenDetails={() => onOpenDetails(apt)}
                onOpenReschedule={() => onOpenReschedule(apt)}
                onOpenCancel={() => onOpenCancel(apt)}
                onStatusChange={onStatusChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Subcomponent for each appointment row
function AppointmentCard({
  appointment,
  onOpenDetails,
  onOpenReschedule,
  onOpenCancel,
  onStatusChange,
}) {
  const [copied, setCopied] = useState(false);
  const details = getAppointmentMeetingDetails(appointment);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(details.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
  const isInProgress = appointment.status === 'in_progress' || appointment.status === 'in_waiting';
  const isCompleted = appointment.status === 'completed';
  const isCancelled = appointment.status === 'cancelled';

  return (
    <div
      className={`p-4 rounded-2xl border transition-all ${
        isInProgress
          ? 'bg-teal-50/40 border-teal-200 shadow-2xs'
          : isCancelled
          ? 'bg-rose-50/20 border-rose-100 opacity-80'
          : 'bg-slate-50/60 border-slate-100 hover:bg-slate-50'
      }`}
    >
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Patient Details */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold shrink-0 ${
              isInProgress
                ? 'bg-teal-700 text-white shadow-2xs'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            <User className="w-5 h-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900">
                {appointment.patientName}
              </span>
              <span className="text-xs text-slate-500">
                ({toPersianDigits(appointment.patientAge)} ساله)
              </span>

              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${currentStatus.bg}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${currentStatus.dot}`} />
                <span>{currentStatus.label}</span>
              </span>

              {appointment.rescheduledFrom && (
                <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md border border-amber-200">
                  جابه‌جاشده
                </span>
              )}
            </div>

            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
              <span className="truncate max-w-xs sm:max-w-md">
                علت: {appointment.reason || 'مشاوره دوره‌ای سالمند'}
              </span>
              <span className="text-slate-300">•</span>
              <span className="font-mono text-[11px] text-slate-400" dir="ltr">
                {appointment.patientPhone}
              </span>
            </div>
          </div>
        </div>

        {/* Date, Time & CTAs */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-3 w-full lg:w-auto shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-200/60">
          <div className="text-right sm:text-left lg:text-right">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {appointment.dateFormatted} • ساعت {toPersianDigits(appointment.startTime)}
              </span>
            </div>
            <div className="text-[11px] text-teal-800 font-semibold mt-0.5">
              {appointment.typeTitle}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {/* If video appointment and not completed/cancelled */}
            {appointment.type === 'video' && !isCompleted && !isCancelled && (
              <a
                href={details.link}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-3.5 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Video className="w-3.5 h-3.5" />
                <span>شروع مشاوره</span>
                <ExternalLink className="w-3 h-3 text-teal-200" />
              </a>
            )}

            {/* Quick Status Confirm for Pending */}
            {appointment.status === 'pending_confirmation' && (
              <button
                type="button"
                onClick={() => onStatusChange(appointment.id, 'confirmed')}
                className="h-9 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                تأیید
              </button>
            )}

            {/* View Details */}
            <button
              type="button"
              onClick={onOpenDetails}
              className="h-9 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
              title="مشاهده جزئیات کامل"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">جزئیات</span>
            </button>

            {/* Reschedule Button */}
            {!isCompleted && !isCancelled && (
              <button
                type="button"
                onClick={onOpenReschedule}
                className="h-9 px-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                title="تغییر زمان نوبت"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              </button>
            )}

            {/* Cancel Button */}
            {!isCompleted && !isCancelled && (
              <button
                type="button"
                onClick={onOpenCancel}
                className="h-9 px-2.5 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 hover:border-rose-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                title="لغو نوبت"
              >
                <XCircle className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
