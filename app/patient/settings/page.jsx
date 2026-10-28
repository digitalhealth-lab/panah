"use client";

import React, { useState, useEffect } from 'react';
import { Settings, User, Bell, Volume2, Type, ShieldCheck, LogOut } from 'lucide-react';
import { logout } from '../../../src/utils/auth';

const FONT_OPTIONS = [
  { id: 'normal', label: 'استاندارد (۱۶px)', percent: '100%', className: 'text-scale-normal' },
  { id: 'large', label: 'بزرگ (۱۸px)', percent: '112.5%', className: 'text-scale-lg' },
  { id: 'extra-large', label: 'بسیار بزرگ (۲۰px)', percent: '125%', className: 'text-scale-xl' },
];

export default function PatientSettingsPage() {
  const [fontSize, setFontSize] = useState('normal');
  const [soundAlerts, setSoundAlerts] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('user_font_scale');
      if (saved && FONT_OPTIONS.some((o) => o.id === saved)) {
        setFontSize(saved);
      }
    } catch {}
  }, []);

  const handleScaleChange = (scaleId) => {
    const opt = FONT_OPTIONS.find((o) => o.id === scaleId) || FONT_OPTIONS[0];
    setFontSize(scaleId);
    if (typeof document !== 'undefined') {
      document.documentElement.style.fontSize = opt.percent;
      FONT_OPTIONS.forEach((o) => document.documentElement.classList.remove(o.className));
      document.documentElement.classList.add(opt.className);
      document.documentElement.setAttribute('data-font-scale', opt.id);
    }
    try {
      localStorage.setItem('user_font_scale', scaleId);
    } catch {}
  };

  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          تنظیمات کاربری و دسترس‌پذیری
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          شخصی‌سازی اندازه فونت، اعلان‌های صوتی یادآور دارو و اطلاعات کاربری
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] space-y-6">
        {/* Profile info summary */}
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-xl font-black">
            اح
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">حاج احمد رضایی</h3>
            <p className="text-xs text-slate-500 mt-0.5">شماره پرونده سلامت: PN-۸۸۴۰۲ • شماره تماس: ۰۹۱۲۳۴۵۶۷۸۹</p>
          </div>
        </div>

        {/* Accessibility Preferences */}
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Type className="w-4 h-4 text-emerald-700" />
            <span>اندازه قلم و متون سامانه</span>
          </h4>
          <div className="grid grid-cols-3 gap-3">
            {FONT_OPTIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => handleScaleChange(f.id)}
                className={`h-12 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                  fontSize === f.id
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950 ring-2 ring-emerald-500/20'
                    : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sound Reminders */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-emerald-700" />
            <div>
              <div className="text-sm font-bold text-slate-900">یادآور صوتی مصرف دارو</div>
              <div className="text-xs text-slate-500">پخش زنگ صوتی آرام هنگام فرارسیدن زمان مصرف قرص‌ها</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSoundAlerts(!soundAlerts)}
            className={`w-14 h-8 rounded-full transition-colors relative cursor-pointer ${
              soundAlerts ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full bg-white absolute top-1 transition-transform ${
                soundAlerts ? 'left-1' : 'right-1'
              }`}
            />
          </button>
        </div>

        {/* Logout Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-slate-100">
          <div>
            <div className="text-sm font-bold text-slate-900">خروج از حساب کاربری</div>
            <div className="text-xs text-slate-500 mt-0.5">پایان نشست فعلی و خروج امن از سامانه پناه</div>
          </div>
          <button
            type="button"
            onClick={() => logout('/')}
            className="flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-600" />
            <span>خروج از حساب کاربری</span>
          </button>
        </div>
      </div>
    </div>
  );
}
