"use client";

import React, { useState } from 'react';
import { Settings, User, Bell, ShieldCheck, Clock, Award } from 'lucide-react';

export default function DoctorSettingsPage() {
  const [autoConfirm, setAutoConfirm] = useState(true);

  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          تنظیمات مطب ابری و حساب کاربری
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          اطلاعات هویتی نظام پزشکی، حساب بانکی تسویه، ساعات پذیرش و اعلانات
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400"
            alt="دکتر مریم رضایی"
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
          />
          <div>
            <h3 className="text-lg font-black text-slate-900">دکتر مریم رضایی</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              فوق‌تخصص قلب و عروق سالمندان • کد نظام پزشکی: ۴۴۲۹۱ • تایید شده توسط سازمان نظام پزشکی
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-slate-900">تایید خودکار نوبت‌های رزرو شده</div>
              <div className="text-xs text-slate-500">نوبت‌های آنلاین بیماران بدون نیاز به تایید دستی قطعی شوند</div>
            </div>
            <button
              type="button"
              onClick={() => setAutoConfirm(!autoConfirm)}
              className={`w-14 h-8 rounded-full transition-colors relative cursor-pointer ${
                autoConfirm ? 'bg-teal-700' : 'bg-slate-300'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full bg-white absolute top-1 transition-transform ${
                  autoConfirm ? 'left-1' : 'right-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
