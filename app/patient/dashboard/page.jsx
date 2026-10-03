"use client";

import React from 'react';
import {
  Calendar,
  Video,
  Clock,
  Pill,
  FileText,
  User,
  LogOut,
  ArrowRight,
  Heart,
  PhoneCall,
} from 'lucide-react';

export default function PatientDashboard() {
  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-150 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center font-bold">
            <Heart className="w-5 h-5 text-teal-700" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-black text-slate-900">
              پرونده سلامت و نوبت‌های من
            </div>
            <div className="text-[11px] text-slate-500">
              سامانه پناه ویژه سالمندان و همراهان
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
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Welcome */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-lg shadow-teal-900/10">
          <div>
            <h1 className="text-2xl font-black mb-2">سلام، به پنل کاربری پناه خوش آمدید</h1>
            <p className="text-teal-100 text-sm max-w-xl">
              نوبت‌های مشاوره، یادآور مصرف داروها و توصیه‌های مراقبتی پزشکان متخصص شما در این بخش قابل مشاهده است.
            </p>
          </div>
          <a
            href="/"
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 flex items-center gap-2 transition-colors self-start sm:self-auto"
          >
            <span>جستجوی پزشک جدید</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Upcoming appointments */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-150 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-700" />
              <span>نوبت‌های آینده شما</span>
            </h2>
            <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-bold">
              ۱ نوبت فعال
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400"
                alt="دکتر مریم رضایی"
                className="w-12 h-12 rounded-full object-cover border border-slate-200"
              />
              <div>
                <div className="text-sm font-bold text-slate-900">ویزیت ویدیویی با دکتر مریم رضایی</div>
                <div className="text-xs text-slate-600 mt-0.5">فوق‌تخصص بیماری‌های قلب و عروق سالمندان</div>
                <div className="text-[11px] text-teal-800 font-semibold mt-1">امروز - ساعت ۱۷:۰۰</div>
              </div>
            </div>

            <button
              type="button"
              className="px-4 py-2.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold transition-colors flex items-center gap-1.5 self-end sm:self-auto"
            >
              <Video className="w-4 h-4" />
              <span>ورود به اتاق ویزیت تصویری</span>
            </button>
          </div>
        </div>

        {/* Daily Pill Reminder Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-150 shadow-sm space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Pill className="w-5 h-5 text-teal-700" />
            <span>یادآور مصرف داروهای امروز</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-900">قرص متفورمین ۵۰۰ (قند خون)</div>
                <div className="text-[11px] text-slate-500 mt-0.5">همراه با ناهار - ۱ عدد</div>
              </div>
              <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                مصرف شد ✓
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-900">قرص لوزارتان ۲۵ (فشار خون)</div>
                <div className="text-[11px] text-slate-500 mt-0.5">ساعت ۲۰:۰۰ شب - ۱ عدد</div>
              </div>
              <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-semibold">
                یادآوری ساعت ۲۰
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
