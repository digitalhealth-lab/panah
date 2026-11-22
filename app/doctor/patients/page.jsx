"use client";

import React from 'react';
import { Users, Search, FileText, ChevronLeft, PhoneCall } from 'lucide-react';

export default function DoctorPatientsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            فهرست بیماران و پرونده‌های سلامت
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            سوابق درمانی، پرونده دارویی و روند پایش شاخص‌های حیاتی سالمندان تحت نظر
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="جستجوی نام یا کدملی بیمار..."
            className="w-full h-10 pr-9 pl-3 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-700"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-3">
        {[
          { name: 'حاج احمد رضایی', code: 'PN-۸۸۴۰۲', age: '۷۴ ساله', condition: 'فشار خون و بیماری کرونری', visits: '۴ مشاوره' },
          { name: 'زهرا سادات حسینی', code: 'PN-۷۷۲۱۹', age: '۶۸ ساله', condition: 'آریتمی و اضطراب', visits: '۲ مشاوره' },
          { name: 'غلامحسین کمالی', code: 'PN-۶۶۱۰۴', age: '۸۱ ساله', condition: 'نارسایی خفیف و آلزایمر مقدماتی', visits: '۶ مشاوره' },
        ].map((patient, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-slate-50/60 border border-slate-100 hover:bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{patient.name}</span>
                <span className="text-[10px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded font-semibold border border-teal-100">
                  {patient.code}
                </span>
                <span className="text-xs text-slate-500">({patient.age})</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">تشخیص: {patient.condition}</p>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <span className="text-xs text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                {patient.visits}
              </span>
              <button
                type="button"
                className="h-9 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold flex items-center gap-1 border border-teal-100 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>مشاهده پرونده کامل</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
