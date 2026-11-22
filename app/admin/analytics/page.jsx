"use client";

import React from 'react';
import { BarChart3, TrendingUp, Users, Calendar, ArrowUpRight } from 'lucide-react';

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          آمار و گزارش‌های تحلیلی پلتفرم
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          روند رشد مشاوره‌های آنلاین، پراکندگی جغرافیایی سالمندان و شاخص‌های کیفی مشاوره
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="text-xs font-bold text-slate-400 mb-1">مجموع مشاوره‌های انجام‌شده</div>
          <div className="text-2xl sm:text-3xl font-black text-indigo-950">۳,۴۸۰ جلسه</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>۲۴٪ رشد نسبت به ماه گذشته</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="text-xs font-bold text-slate-400 mb-1">شاخص رضایت عمومی (NPS)</div>
          <div className="text-2xl sm:text-3xl font-black text-indigo-950">۹۲ از ۱۰۰</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">سطح عالی ارزیابی سالمندان</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="text-xs font-bold text-slate-400 mb-1">میانگین مدت مشاوره تصویری</div>
          <div className="text-2xl sm:text-3xl font-black text-indigo-950">۲۱ دقیقه</div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">استاندارد مصوب: ۱۵ الی ۳۰ دقیقه</div>
        </div>
      </div>
    </div>
  );
}
