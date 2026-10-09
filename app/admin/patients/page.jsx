"use client";

import React from 'react';
import { Users, Search, PhoneCall, CheckCircle2 } from 'lucide-react';

export default function AdminPatientsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            مدیریت بیماران و حساب‌های کاربری
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            پایش هویت بیماران سالمند، شماره‌های تماس همراهان و دسترسی‌های ثبت نوبت
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="جستجوی نام یا شماره همراه..."
            className="w-full h-10 pr-9 pl-3 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-3">
        {[
          { name: 'حاج احمد رضایی', age: '۷۴ ساله', phone: '۰۹۱۲۳۴۵۶۷۸۹', city: 'تهران', visits: '۴ ویزیت' },
          { name: 'زهرا سادات حسینی', age: '۶۸ ساله', phone: '۰۹۱۸۱۱۱۴۴۵۵', city: 'اصفهان', visits: '۲ ویزیت' },
          { name: 'غلامحسین کمالی', age: '۸۱ ساله', phone: '۰۹۱۳۲۲۲۳۳۴۴', city: 'شیراز', visits: '۶ ویزیت' },
        ].map((patient, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{patient.name}</span>
                <span className="text-xs text-slate-400">({patient.age})</span>
                <span className="text-xs text-slate-500">شماره تماس: {patient.phone}</span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">شهر سکونت: {patient.city} • سابقه: {patient.visits}</div>
            </div>

            <button
              type="button"
              className="h-9 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer self-end sm:self-auto"
            >
              مشاهده سوابق
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
