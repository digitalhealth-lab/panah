"use client";

import React from 'react';
import { Stethoscope, CheckCircle2, XCircle, Search, Filter } from 'lucide-react';

export default function AdminDoctorsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            مدیریت پزشکان و تایید احراز هویت
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            بررسی پرونده‌های نظام پزشکی، مدارک تخصصی و فعال‌سازی دسترسی‌های طبابت آنلاین
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="جستجوی نام پزشک یا کد نظام پزشکی..."
            className="w-full h-10 pr-9 pl-3 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-3">
        {[
          { name: 'دکتر مریم رضایی', spec: 'فوق‌تخصص بیماری‌های قلب و عروق سالمندان', code: '۴۴۲۹۱', status: 'تایید شده و فعال', active: true },
          { name: 'دکتر کامران شریفی', spec: 'فوق‌تخصص مغز و اعصاب و حافظه', code: '۷۷۱۰۲', status: 'در انتظار تایید مدارک', active: false },
          { name: 'دکتر فرشته انصاری', spec: 'متخصص چشم‌پزشکی کهنسالی', code: '۹۹۴۰۳', status: 'در انتظار تایید مدارک', active: false },
        ].map((doc, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{doc.name}</span>
                <span className="text-xs text-slate-500">کد نظام: {doc.code}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    doc.active
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                      : 'bg-amber-50 text-amber-800 border border-amber-200/70'
                  }`}
                >
                  {doc.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{doc.spec}</p>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                className="h-9 px-3.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 rounded-xl text-xs font-bold border border-indigo-100 transition-colors cursor-pointer"
              >
                مشاهده پرونده کامل
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
