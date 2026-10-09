"use client";

import React from 'react';
import { CalendarRange, Video, Clock } from 'lucide-react';

export default function AdminAppointmentsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          لیست کل نوبت‌های سامانه
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          نظارت بر تمامی ویزیت‌های در جریان، نوبت‌های آینده و جلسات پایان‌یافته در سطح کل کشور
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-3">
        {[
          { doctor: 'دکتر مریم رضایی', patient: 'حاج احمد رضایی', time: '۱۷:۰۰', status: 'اتاق ویزیت فعال', type: 'تصویری' },
          { doctor: 'دکتر علیرضا صادقی', patient: 'زهرا موسوی', time: '۱۸:۱۵', status: 'در صف ورود', type: 'تلفنی' },
          { doctor: 'دکتر سعید کاظمی', patient: 'غلامحسین کمالی', time: '۱۹:۳۰', status: 'رزرو قطعی', type: 'تصویری' },
        ].map((item, idx) => (
          <div key={idx} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-slate-900">{item.patient} ↔ {item.doctor}</div>
              <div className="text-xs text-slate-500 mt-0.5">زمان: {item.time} • نوع: {item.type}</div>
            </div>
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-xl border border-indigo-100">
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
