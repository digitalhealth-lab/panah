"use client";

import React from 'react';
import { LifeBuoy, MessageSquare, AlertCircle, Clock } from 'lucide-react';

export default function AdminTicketsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          تیکت‌ها و درخواست‌های پشتیبانی
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          رسیدگی به مشکلات واریز، اتصال اتاق مشاوره و راهنمایی سالمندان و همراهان
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-3">
        {[
          { title: 'مشکل عدم دریافت کد تایید پیامکی ورود', user: 'حاج احمد رضایی', priority: 'فوری', time: '۱۵ دقیقه پیش', status: 'در حال بررسی' },
          { title: 'درخواست تغییر ساعت نوبت مشاوره با دکتر رضایی', user: 'زهرا موسوی', priority: 'عادی', time: '۱ ساعت پیش', status: 'پاسخ داده شد' },
        ].map((tk, idx) => (
          <div key={idx} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-slate-900">{tk.title}</div>
              <div className="text-xs text-slate-500 mt-0.5">کاربر: {tk.user} • {tk.time} • اولویت: {tk.priority}</div>
            </div>
            <button
              type="button"
              className="h-9 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              پاسخ به تیکت
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
