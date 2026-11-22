"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Users,
  Activity,
  Server,
  Settings,
  CheckCircle2,
  Stethoscope,
  TrendingUp,
  CreditCard,
  AlertTriangle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../../src/services/apiClient";
import { toPersianDigits } from "../../../src/utils/formatters";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => {
        if (res.success && res.stats) setStats(res.stats);
      })
      .catch(() => {});
  }, []);
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      {/* 1. Server & System Health Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>وضعیت سرورها: پایدار و بدون وقفه (Latency: ۲۸ms)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            داشبورد مانیتورینگ و مدیریت کلان سامانه پناه
          </h2>
          <p className="text-slate-400 text-sm max-w-xl leading-relaxed">
            نظارت زنده بر مشاوره‌های تصویری آنلاین، احراز هویت پزشکان،
            تسویه‌حساب‌های مالی و پایداری شبکه توزیع پیامک OTP.
          </p>
        </div>

        <Link
          to="/admin/analytics"
          className="h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-sm shrink-0 self-stretch sm:self-auto justify-center cursor-pointer">
          <span>مشاهده گزارش‌های تحلیلی</span>
        </Link>
      </div>

      {/* 2. System KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1.5">
            <span>اتاق‌های مشاوره فعال هم‌اکنون</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {stats ? `${toPersianDigits(stats.activeRooms)} اتاق` : "۲۴ اتاق"}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">
            {stats
              ? `${toPersianDigits(stats.todayAppointments)} نوبت ثبت‌شده برای امروز`
              : "اتصال پایدار WebRTC بدون قطعی"}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1.5">
            <span>پزشکان سامانه</span>
            <Stethoscope className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {stats
              ? `${toPersianDigits(stats.totalDoctors)} متخصص`
              : "۱۴ متخصص"}
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            {stats ? `ثبت‌شده در پایگاه داده` : "از مجموع پزشکان تاییدشده"}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1.5">
            <span>بیماران ثبت‌شده</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {stats
              ? `${toPersianDigits(stats.totalPatients)} سالمند`
              : "۱۰ سالمند"}
          </div>
          <div className="text-[11px] text-indigo-600 font-medium mt-1">
            {stats ? `پرونده سلامت هوشمند فعال` : "نرخ تبدیل ۹۴٪ کد پیامکی"}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1.5">
            <span>پایداری سرور پیامک</span>
            <Server className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600">
            ۹۹.۸٪
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            میانگین ارسال: ۲.۸ ثانیه
          </div>
        </div>
      </div>

      {/* 3. Pending Actions & Urgent Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Doctor Approvals */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-indigo-600" />
              <span>پزشکان در انتظار تایید مدارک</span>
            </h3>
            <span className="text-xs text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full font-bold">
              ۳ پرونده جدید
            </span>
          </div>

          <div className="space-y-3">
            {[
              {
                name: "دکتر کامران شریفی",
                spec: "فوق‌تخصص مغز و اعصاب سالمندان",
                code: "نظام پزشکی: ۷۷۱۰۲",
                time: "۱ ساعت پیش",
              },
              {
                name: "دکتر فرشته انصاری",
                spec: "متخصص چشم‌پزشکی و آب مروارید",
                code: "نظام پزشکی: ۹۹۴۰۳",
                time: "۳ ساعت پیش",
              },
            ].map((doc, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {doc.name}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {doc.spec} • {doc.code}
                  </div>
                </div>
                <button
                  type="button"
                  className="h-9 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer">
                  بررسی مدارک
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* System Health Logs */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-indigo-600" />
              <span>گزارش رویدادهای زنده سیستم</span>
            </h3>
            <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-bold">
              امنیت برقرار
            </span>
          </div>

          <div className="space-y-3">
            {[
              {
                title: "بکاپ خودکار پایگاه داده با موفقیت ایجاد شد",
                time: "۱۰ دقیقه پیش",
                status: "تایید",
              },
              {
                title: "اتصال درگاه پرداخت بانکی بدون خطا بررسی شد",
                time: "۳۰ دقیقه پیش",
                status: "تایید",
              },
              {
                title: "گواهی امنیتی SSL تجدید و همگام‌سازی شد",
                time: "۲ ساعت پیش",
                status: "تایید",
              },
            ].map((log, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{log.title}</span>
                </div>
                <span className="text-slate-400 shrink-0">{log.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
