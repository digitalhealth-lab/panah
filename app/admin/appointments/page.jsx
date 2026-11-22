"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  CalendarRange,
  Video,
  Clock,
  Search,
  Filter,
  User,
  Stethoscope,
  Building2,
  Phone,
  MessageSquare,
  Award,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  RefreshCw,
  ExternalLink,
  ChevronLeft,
  Calendar,
  Activity,
  CreditCard,
  ShieldAlert,
  CalendarDays,
  Sparkles,
} from "lucide-react";
import { toPersianDigits, formatPrice } from "../../../src/utils/formatters";
import { api } from "../../../src/services/apiClient";
import { APPOINTMENTS_UPDATED_EVENT } from "../../../src/services/appointmentService";

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [doctorsList, setDoctorsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [selectedDoctor, setSelectedDoctor] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [timeframe, setTimeframe] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Selected appointment for detail drawer / modal
  const [selectedApt, setSelectedApt] = useState(null);
  const [detailHistory, setDetailHistory] = useState([]);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Cancellation modal state
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReasonInput, setCancelReasonInput] = useState(
    "لغو توسط مدیر سیستم جهت بررسی امنیتی",
  );

  // Load data from Unified SQLite REST API
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [aptsRes, doctorsRes, statsRes] = await Promise.all([
        api.get("/admin/appointments"),
        api.get("/admin/doctors"),
        api.get("/admin/stats"),
      ]);

      if (aptsRes.success && Array.isArray(aptsRes.appointments)) {
        setAppointments(aptsRes.appointments);
      }
      if (statsRes.success && statsRes.stats) {
        setStats(statsRes.stats);
      }
      if (doctorsRes.success && Array.isArray(doctorsRes.doctors)) {
        setDoctorsList(doctorsRes.doctors);
      }
    } catch (err) {
      console.error("Failed to load admin appointment data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Silent reload without triggering full-page loading skeleton
  const silentReload = useCallback(async () => {
    try {
      const [aptsRes, doctorsRes, statsRes] = await Promise.all([
        api.get("/admin/appointments"),
        api.get("/admin/doctors"),
        api.get("/admin/stats"),
      ]);

      if (aptsRes.success && Array.isArray(aptsRes.appointments)) {
        setAppointments(aptsRes.appointments);
      }
      if (statsRes.success && statsRes.stats) {
        setStats(statsRes.stats);
      }
      if (doctorsRes.success && Array.isArray(doctorsRes.doctors)) {
        setDoctorsList(doctorsRes.doctors);
      }
    } catch (err) {
      // Ignore background errors
    }
  }, []);

  useEffect(() => {
    loadData();

    const handleUpdate = () => {
      loadData();
    };

    window.addEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);

    // Auto-revalidate periodically (silent background sync)
    const interval = setInterval(silentReload, 30000);

    return () => {
      window.removeEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);
      clearInterval(interval);
    };
  }, [loadData, silentReload]);

  // Open Details Modal and fetch history
  const handleOpenDetails = async (apt) => {
    setSelectedApt(apt);
    setIsDetailOpen(true);
    try {
      const res = await api.get(`/appointments/${apt.id}`);
      if (res.success && res.appointment) {
        setSelectedApt(res.appointment);
        setDetailHistory(res.appointment.history || []);
      }
    } catch {
      setDetailHistory([]);
    }
  };

  // Admin Cancel Action
  const handleAdminCancel = async () => {
    if (!selectedApt) return;
    try {
      const res = await api.patch(`/appointments/${selectedApt.id}`, {
        status: "cancelled",
        cancellationReason: cancelReasonInput.trim() || "لغو توسط مدیر سامانه",
      });
      if (res.success) {
        setIsCancelModalOpen(false);
        setIsDetailOpen(false);
        setSelectedApt(null);
        await loadData();
      }
    } catch (err) {
      alert("خطا در لغو نوبت.");
    }
  };

  // Filtered Appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      // Doctor filter
      if (selectedDoctor !== "all") {
        const cleanApt = (apt.doctorId || "").replace(/[^0-9]/g, "");
        const cleanDoc = selectedDoctor.replace(/[^0-9]/g, "");
        if (cleanApt !== cleanDoc) return false;
      }

      // Status filter
      if (selectedStatus !== "all" && apt.status !== selectedStatus) {
        return false;
      }

      // Type filter
      if (
        selectedType !== "all" &&
        apt.visitType !== selectedType &&
        apt.type !== selectedType
      ) {
        return false;
      }

      // Timeframe
      const todayStr = new Date().toISOString().slice(0, 10);
      const aptDate = apt.appointmentDate || apt.date || "";
      if (timeframe === "today") {
        if (aptDate !== todayStr || apt.status === "cancelled") return false;
      } else if (timeframe === "upcoming") {
        if (aptDate < todayStr || apt.status === "cancelled") return false;
      } else if (timeframe === "past") {
        if (
          aptDate >= todayStr &&
          apt.status !== "completed" &&
          apt.status !== "no_show"
        )
          return false;
        if (apt.status === "cancelled") return false;
      } else if (timeframe === "cancelled") {
        if (apt.status !== "cancelled") return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const mPatient = (apt.patientName || "").toLowerCase().includes(q);
        const mDoctor = (apt.doctorName || "").toLowerCase().includes(q);
        const mPhone = (apt.patientPhone || "").toLowerCase().includes(q);
        const mReason = (apt.reason || "").toLowerCase().includes(q);
        const mId = (apt.id || "").toLowerCase().includes(q);
        if (!mPatient && !mDoctor && !mPhone && !mReason && !mId) return false;
      }

      return true;
    });
  }, [
    appointments,
    selectedDoctor,
    selectedStatus,
    selectedType,
    timeframe,
    searchQuery,
  ]);

  const resetFilters = () => {
    setSelectedDoctor("all");
    setSelectedStatus("all");
    setSelectedType("all");
    setTimeframe("all");
    setSearchQuery("");
  };

  const statusConfig = {
    pending_confirmation: {
      label: "در انتظار تأیید",
      bg: "bg-amber-50 text-amber-800 border-amber-200",
      dot: "bg-amber-500",
    },
    confirmed: {
      label: "تأیید شده",
      bg: "bg-teal-50 text-teal-800 border-teal-200",
      dot: "bg-teal-500",
    },
    in_waiting: {
      label: "در حال انتظار",
      bg: "bg-sky-50 text-sky-800 border-sky-200",
      dot: "bg-sky-500 animate-pulse",
    },
    in_progress: {
      label: "در حال انجام",
      bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      dot: "bg-emerald-500 animate-pulse",
    },
    completed: {
      label: "انجام شده",
      bg: "bg-slate-100 text-slate-700 border-slate-200",
      dot: "bg-slate-400",
    },
    cancelled: {
      label: "لغو شده",
      bg: "bg-rose-50 text-rose-800 border-rose-200",
      dot: "bg-rose-500",
    },
    no_show: {
      label: "عدم مراجعه",
      bg: "bg-orange-50 text-orange-800 border-orange-200",
      dot: "bg-orange-500",
    },
  };

  return (
    <div className="space-y-6 font-rokh text-slate-900 pb-12">
      {/* 1. Header & Live Sync CTA */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            مدیریت و نظارت بر کل نوبت‌های سامانه
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            پایش تمامی مشاوره‌های تصویری آنلاین، مشاوره‌های تلفنی، رزروهای
            بیماران و نوبت‌های لغوشده در سراسر پلتفرم
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer">
          <RefreshCw
            className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
          />
          <span>همگام‌سازی زنده</span>
        </button>
      </div>

      {/* 2. Key Administrative Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          {
            label: "کل نوبت‌ها",
            val: stats?.totalAppointments || appointments.length,
            color: "text-slate-900",
            bg: "bg-white",
          },
          {
            label: "نوبت‌های امروز",
            val: stats?.todayAppointments || 0,
            color: "text-teal-800",
            bg: "bg-white",
          },
          {
            label: "اتاق‌های مشاوره فعال",
            val: stats?.activeRooms || 0,
            color: "text-emerald-700",
            bg: "bg-white",
            pulse: true,
          },
          {
            label: "مشاوره‌های انجام‌شده",
            val: stats?.completedAppointments || 0,
            color: "text-indigo-700",
            bg: "bg-white",
          },
          {
            label: "نوبت‌های لغو شده",
            val: stats?.cancelledAppointments || 0,
            color: "text-rose-700",
            bg: "bg-white",
          },
          {
            label: "درآمد کل مشاوره‌ها",
            val: `${formatPrice(stats?.totalRevenue || 0)} ت`,
            color: "text-amber-800",
            bg: "bg-white",
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-2xl border border-slate-100 shadow-[0_2px_15px_rgba(0,0,0,0.02)] space-y-1 ${item.bg}`}>
            <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between">
              <span>{item.label}</span>
              {item.pulse && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )}
            </div>
            <div className={`text-xl sm:text-2xl font-black ${item.color}`}>
              {typeof item.val === "number"
                ? toPersianDigits(item.val)
                : item.val}
            </div>
          </div>
        ))}
      </div>

      {/* 3. Comprehensive Filter Toolbar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جست‌وجوی نام بیمار، نام پزشک، شماره تماس، کد نوبت یا علت مراجعه..."
              className="w-full h-10 pr-10 pl-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
            />
          </div>

          {/* Timeframe Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {[
              { id: "all", label: "همه نوبت‌ها" },
              { id: "today", label: "امروز" },
              { id: "upcoming", label: "آینده" },
              { id: "past", label: "گذشته" },
              { id: "cancelled", label: "لغوشده‌ها" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTimeframe(t.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  timeframe === t.id
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 font-bold ml-1">
            <Filter className="w-3.5 h-3.5" />
            <span>فیلتر پزشک و روش:</span>
          </div>

          {/* Doctor filter */}
          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-indigo-600">
            <option value="all">تمام پزشکان سامانه</option>
            {doctorsList.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.name} ({doc.specialty || doc.title})
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-600">
            <option value="all">تمام وضعیت‌ها</option>
            <option value="pending_confirmation">در انتظار تأیید</option>
            <option value="confirmed">تأیید شده</option>
            <option value="in_waiting">در حال انتظار</option>
            <option value="in_progress">در حال انجام</option>
            <option value="completed">انجام شده</option>
            <option value="cancelled">لغو شده</option>
            <option value="no_show">عدم مراجعه</option>
          </select>

          {/* Visit type filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-600">
            <option value="all">تمام روش‌های مشاوره</option>
            <option value="video">مشاوره تصویری</option>
            <option value="phone">مشاوره تلفنی</option>
            <option value="in_person">مشاوره حضوری مطب</option>
            <option value="text">مشاوره متنی</option>
            <option value="vip">مشاوره ویژه VIP</option>
          </select>

          {(selectedDoctor !== "all" ||
            selectedStatus !== "all" ||
            selectedType !== "all" ||
            timeframe !== "all" ||
            searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-rose-600 hover:text-rose-800 font-bold mr-auto cursor-pointer">
              پاک‌سازی فیلترها
            </button>
          )}
        </div>
      </div>

      {/* 4. Unified Appointments Table & Rows */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs font-bold text-slate-600">
          <span>فهرست کل نوبت‌ها</span>
          <span className="text-indigo-800 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
            {toPersianDigits(filteredAppointments.length)} نوبت مطابق فیلتر
          </span>
        </div>

        {filteredAppointments.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <CalendarRange className="w-7 h-7" />
            </div>
            <div className="text-sm font-bold text-slate-700">
              هیچ نوبتی با شرایط مشخص‌شده یافت نشد
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-indigo-600 font-bold hover:underline cursor-pointer">
              نمایش همه نوبت‌های ثبت‌شده
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAppointments.map((apt) => {
              const statusBadge =
                statusConfig[apt.status] || statusConfig.confirmed;
              const isCancelled = apt.status === "cancelled";
              const isInProgress =
                apt.status === "in_progress" || apt.status === "in_waiting";

              return (
                <div
                  key={apt.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isCancelled
                      ? "bg-rose-50/20 border-rose-100"
                      : isInProgress
                        ? "bg-indigo-50/30 border-indigo-200 shadow-2xs"
                        : "bg-slate-50/60 border-slate-100 hover:bg-slate-50"
                  }`}>
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    {/* Parties (Patient & Doctor) */}
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                          isInProgress
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-200 text-slate-700"
                        }`}>
                        <User className="w-5 h-5" />
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {apt.patientName}
                          </span>
                          <span className="text-xs text-slate-400">↔</span>
                          <span className="text-sm font-bold text-indigo-900 flex items-center gap-1">
                            <Stethoscope className="w-3.5 h-3.5 text-indigo-600" />
                            <span>{apt.doctorName || "دکتر مریم رضایی"}</span>
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge.bg}`}>
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`}
                            />
                            <span>{statusBadge.label}</span>
                          </span>
                        </div>

                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                          <span>علت: {apt.reason || "مشاوره دوره‌ای"}</span>
                          <span className="text-slate-300">•</span>
                          <span
                            className="font-mono text-slate-400 text-[11px]"
                            dir="ltr">
                            {apt.patientPhone}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="font-mono text-slate-400 text-[10px]">
                            کد: {apt.id}
                          </span>
                        </div>

                        {apt.cancellationReason && (
                          <div className="text-[11px] text-rose-700 font-bold bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-100">
                            علت لغو: {apt.cancellationReason}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Timing & Actions */}
                    <div className="flex items-center justify-between lg:justify-end gap-3 w-full lg:w-auto shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-200/50">
                      <div className="text-right">
                        <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {apt.dateFormatted || apt.appointmentDate} • ساعت{" "}
                            {toPersianDigits(apt.startTime)}
                          </span>
                        </div>
                        <div className="text-[11px] text-indigo-700 font-semibold mt-0.5">
                          {apt.typeTitle || apt.visitType} •{" "}
                          {formatPrice(apt.price)} تومان
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(apt)}
                          className="h-9 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer">
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          <span>جزئیات و تاریخچه</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. APPOINTMENT DETAIL & AUDIT HISTORY MODAL */}
      {isDetailOpen && selectedApt && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative space-y-5 animate-in fade-in zoom-in-95 duration-150 my-8 text-right">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    پرونده نظارتی نوبت
                  </h3>
                  <p className="text-xs font-mono text-slate-400">
                    کد رهگیری: {selectedApt.id}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsDetailOpen(false);
                  setSelectedApt(null);
                }}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer">
                ✕
              </button>
            </div>

            {/* Parties info */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">بیمار:</span>
                <span className="font-bold text-slate-900">
                  {selectedApt.patientName} (
                  {toPersianDigits(selectedApt.patientAge || 70)} ساله)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">شماره تلفن بیمار:</span>
                <span className="font-mono font-bold text-slate-800" dir="ltr">
                  {selectedApt.patientPhone}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">پزشک معالج:</span>
                <span className="font-bold text-indigo-900">
                  {selectedApt.doctorName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">زمان حضور:</span>
                <span className="font-bold text-slate-900">
                  {selectedApt.dateFormatted || selectedApt.appointmentDate}{" "}
                  ساعت {toPersianDigits(selectedApt.startTime)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">تعرفه مشاوره:</span>
                <span className="font-bold text-emerald-700">
                  {formatPrice(selectedApt.price)} تومان
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200/60 pt-2">
                <span className="text-slate-500">وضعیت فعلی:</span>
                <span className="font-bold text-indigo-700">
                  {selectedApt.status}
                </span>
              </div>
              {selectedApt.cancellationReason && (
                <div className="text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-100">
                  علت لغو نوبت: {selectedApt.cancellationReason}
                </div>
              )}
            </div>

            {/* Audit History Timeline */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                <span>تاریخچه تغییرات ثبت‌شده :</span>
              </div>

              {detailHistory.length === 0 ? (
                <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-400 text-center">
                  تاریخچه اختصاصی ثبت نشده است.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {detailHistory.map((h, i) => (
                    <div
                      key={h.id || i}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-[11px] space-y-0.5">
                      <div className="flex items-center justify-between text-slate-700 font-bold">
                        <span>{h.description || "تغییر وضعیت"}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {h.createdAt?.slice(0, 19).replace("T", " ")}
                        </span>
                      </div>
                      {h.previousStatus && h.newStatus && (
                        <div className="text-slate-500 text-[10px]">
                          وضعیت: {h.previousStatus} &rarr; {h.newStatus}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              {selectedApt.status !== "cancelled" &&
              selectedApt.status !== "completed" ? (
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(true)}
                  className="h-9 px-3.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-colors cursor-pointer">
                  لغو اداری نوبت
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => {
                  setIsDetailOpen(false);
                  setSelectedApt(null);
                }}
                className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer">
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. ADMIN CANCELLATION MODAL */}
      {isCancelModalOpen && selectedApt && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative space-y-4 text-right">
            <div className="flex items-center gap-2.5 text-rose-700 pb-2 border-b border-slate-100">
              <AlertTriangle className="w-5 h-5" />
              <h4 className="text-base font-black">
                لغو نوبت توسط مدیریت سیستم
              </h4>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              با لغو این نوبت، وضعیت آن در کل سامانه (پنل بیمار و پزشک) به «لغو
              شده» تغییر یافته و ساعت آن در تقویم آزاد خواهد شد.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                علت لغو نوبت:
              </label>
              <textarea
                rows={2}
                value={cancelReasonInput}
                onChange={(e) => setCancelReasonInput(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-rose-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="h-9 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer">
                انصراف
              </button>
              <button
                type="button"
                onClick={handleAdminCancel}
                className="h-9 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer">
                تأیید لغو اداری
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
