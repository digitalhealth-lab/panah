"use client";

import React from 'react';
import {
  ShieldAlert,
  Users,
  Activity,
  Server,
  Settings,
  LogOut,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export default function AdminDashboard() {
  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-150 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold">
            <ShieldAlert className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-black text-slate-900">
              مرکز مدیریت پلتفرم پناه
            </div>
            <div className="text-[11px] text-slate-500">
              مدیر ارشد سامانه سلامت هوشمند
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            className="text-xs font-bold text-slate-600 hover:text-teal-800 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors"
          >
            صفحه اصلی
          </a>
          <a
            href="/login"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="خروج"
          >
            <LogOut className="w-4 h-4" />
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold mb-3 border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>وضعیت سرورها: پایدار و با کمترین تاخیر (Latency: 28ms)</span>
            </div>
            <h1 className="text-2xl font-black">داشبورد مانیتورینگ و مدیریت کل</h1>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              نظارت بر ویزیت‌های زنده، تایید هویت پزشکان جدید و مدیریت ظرفیت اتاق‌های مشاوره تصویری.
            </p>
          </div>
          <a
            href="/"
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-colors"
          >
            بازگشت به سایت
          </a>
        </div>

        {/* System KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm">
            <div className="text-xs text-slate-400 font-bold mb-1">ویزیت‌های فعال هم‌اکنون</div>
            <div className="text-3xl font-black text-teal-800">۲۴ اتاق</div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1">اتصال پایدار WebRTC</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm">
            <div className="text-xs text-slate-400 font-bold mb-1">پزشکان آنلاین</div>
            <div className="text-3xl font-black text-slate-900">۱۸ متخصص</div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">از مجموع ۴۸ پزشک تاییدشده</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm">
            <div className="text-xs text-slate-400 font-bold mb-1">کاربران ثبت‌نامی امروز</div>
            <div className="text-3xl font-black text-slate-900">+۱۴۵ نفر</div>
            <div className="text-[11px] text-teal-700 font-medium mt-1">نرخ تبدیل ۹۴٪ کد پیامکی</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm">
            <div className="text-xs text-slate-400 font-bold mb-1">پایداری پیامک OTP</div>
            <div className="text-3xl font-black text-emerald-600">۹۹.۸٪</div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">میانگین ارسال: ۳.۲ ثانیه</div>
          </div>
        </div>
      </main>
    </div>
  );
}
