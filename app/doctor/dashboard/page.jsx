"use client";

import React, { useState } from 'react';
import {
  Stethoscope,
  Video,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  Bell,
  LogOut,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export default function DoctorDashboard() {
  const [isOnline, setIsOnline] = useState(true);

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-150 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center font-bold">
            <Stethoscope className="w-5 h-5 text-teal-700" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-black text-slate-900">
              پیشخوان تخصصی پزشک
            </div>
            <div className="text-[11px] text-slate-500">
              دکتر علیرضا صادقی (متخصص مغز و اعصاب)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Online Toggle */}
          <button
            type="button"
            onClick={() => setIsOnline(!isOnline)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border ${
              isOnline
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
            <span>{isOnline ? 'آماده ویزیت آنلاین' : 'آفلاین'}</span>
          </button>

          <a
            href="/login"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="خروج از حساب"
          >
            <LogOut className="w-4 h-4" />
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-teal-800 to-emerald-800 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-lg shadow-teal-900/10">
          <div>
            <h1 className="text-2xl font-black mb-2">سلام، دکتر صادقی گرامی</h1>
            <p className="text-teal-100 text-sm max-w-xl">
              امروز ۳ نوبت ویزیت تصویری و ۲ مشاوره تلفنی برای شما تنظیم شده است. نخستین ویزیت ۱۰ دقیقه دیگر آغاز می‌شود.
            </p>
          </div>
          <a
            href="/"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 flex items-center gap-2 transition-colors self-start sm:self-auto"
          >
            <span>مشاهده صفحه اصلی پناه</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm">
            <div className="text-xs text-slate-400 font-bold mb-1">ویزیت‌های امروز</div>
            <div className="text-3xl font-black text-slate-900">۵ نوبت</div>
            <div className="text-[11px] text-teal-700 font-medium mt-1">۲ ویزیت تصویری، ۳ تماس تلفنی</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm">
            <div className="text-xs text-slate-400 font-bold mb-1">بیماران پایش مداوم</div>
            <div className="text-3xl font-black text-slate-900">۴۲ سالمند</div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1">تست حافظه و کنترل فشار خون</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm">
            <div className="text-xs text-slate-400 font-bold mb-1">امتیاز رضایت بیماران</div>
            <div className="text-3xl font-black text-amber-500">۴.۸ ★</div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">از مجموع ۱,۶۸۰ نظر ثبت‌شده</div>
          </div>
        </div>

        {/* Today's Queue */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-150 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-700" />
              <span>نوبت‌های در صف مشاوره امروز</span>
            </h2>
            <span className="text-xs text-teal-800 bg-teal-50 px-3 py-1 rounded-full font-bold">
              امروز - مهر ۱۴۰۵
            </span>
          </div>

          <div className="space-y-3">
            {[
              {
                id: 1,
                patient: 'حاج محمد تهرانی (۷۴ ساله)',
                issue: 'بررسی لرزش دست و تست تکمیلی حافظه',
                time: '۱۷:۰۰',
                type: 'تصویری',
                status: 'آماده ورود',
              },
              {
                id: 2,
                patient: 'زهرا موسوی (۶۸ ساله)',
                issue: 'تنظیم داروی خواب و بررسی اضطراب کهنسالی',
                time: '۱۸:۱۵',
                type: 'تلفنی',
                status: 'در صف انتظار',
              },
              {
                id: 3,
                patient: 'غلامحسین کمالی (۸۱ ساله)',
                issue: 'پایش افت حافظه و گزارش تست شناختی',
                time: '۱۹:۳۰',
                type: 'تصویری',
                status: 'در صف انتظار',
              },
            ].map((slot) => (
              <div
                key={slot.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-teal-50/40 border border-slate-200/80 transition-colors gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                    <User className="w-5 h-5 text-teal-700" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{slot.patient}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{slot.issue}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <div className="text-left sm:text-right">
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{slot.time}</span>
                    </div>
                    <div className="text-[10px] text-teal-700 font-semibold">{slot.type}</div>
                  </div>

                  <button
                    type="button"
                    className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Video className="w-4 h-4" />
                    <span>ورود به اتاق ویزیت</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
