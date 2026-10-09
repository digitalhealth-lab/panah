"use client";

import React from 'react';
import { Pill, Search, FileText } from 'lucide-react';

export default function AdminPrescriptionsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          کاتالوگ داروها و نسخه‌های ثبت‌شده
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          بانک اطلاعاتی داروهای مجاز برای تجویز آنلاین و نسخه‌های صادرشده توسط پزشکان
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-3">
        {[
          { name: 'قرص متفورمین ۵۰۰ میلی‌گرم', cat: 'داروهای غدد و دیابت', dosage: 'روزانه ۱ الی ۲ عدد', count: '۳۴۲ تجویز' },
          { name: 'قرص لوزارتان ۲۵ میلی‌گرم', cat: 'داروهای قلبی و عروقی', dosage: 'روزی ۱ عدد پس از شام', count: '۵۱۲ تجویز' },
          { name: 'قرص آتورواستاتین ۲۰ میلی‌گرم', cat: 'تنظیم چربی خون', dosage: 'شبانگاه', count: '۲۸۹ تجویز' },
        ].map((med, idx) => (
          <div key={idx} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-slate-900">{med.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">{med.cat} • {med.dosage}</div>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
              {med.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
