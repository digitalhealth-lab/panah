"use client";

import React, { useState } from 'react';
import { Settings, Shield, Bell, Database, Key } from 'lucide-react';

export default function AdminSettingsPage() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [autoSms, setAutoSms] = useState(true);

  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          تنظیمات زیرساخت و پلتفرم پناه
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          تنظیمات سرورهای WebRTC، درگاه‌های پرداخت، سرویس‌های پیامک و پشتیبان‌گیری
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6">
        <div className="flex items-center justify-between pb-6 border-b border-slate-100">
          <div>
            <div className="text-sm font-bold text-slate-900">ارسال خودکار پیامک یادآور به سالمندان</div>
            <div className="text-xs text-slate-500">ارسال پیامک یادآوری ۱ ساعت قبل از زمان مشاوره به بیمار و همراه</div>
          </div>
          <button
            type="button"
            onClick={() => setAutoSms(!autoSms)}
            className={`w-14 h-8 rounded-full transition-colors relative cursor-pointer ${
              autoSms ? 'bg-indigo-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full bg-white absolute top-1 transition-transform ${
                autoSms ? 'left-1' : 'right-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-slate-900">حالت تعمیرات و نگهداری سرور</div>
            <div className="text-xs text-slate-500">محدودسازی موقت رزرو نوبت‌های جدید برای بروزرسانی زیرساخت</div>
          </div>
          <button
            type="button"
            onClick={() => setMaintenanceMode(!maintenanceMode)}
            className={`w-14 h-8 rounded-full transition-colors relative cursor-pointer ${
              maintenanceMode ? 'bg-rose-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full bg-white absolute top-1 transition-transform ${
                maintenanceMode ? 'left-1' : 'right-1'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
