"use client";

import React from 'react';
import { ShieldCheck, Lock, UserPlus, Key } from 'lucide-react';

export default function AdminRolesPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            نقش‌ها، سطوح دسترسی و امنیت
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            تعریف دسترسی‌های راهبران فنی، مدیران پشتیبانی و اپراتورهای تایید مدارک
          </p>
        </div>

        <button
          type="button"
          className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>تعریف نقش جدید</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-2">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
            <Lock className="w-4 h-4" />
            <span>راهبر کل (SuperAdmin)</span>
          </div>
          <p className="text-xs text-slate-500">دسترسی کامل به تمامی بخش‌ها، گزارش‌های مالی و دیتابیس</p>
          <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">۲ کاربر فعال</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-2">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
            <ShieldCheck className="w-4 h-4" />
            <span>مدیر احراز هویت پزشکان</span>
          </div>
          <p className="text-xs text-slate-500">بررسی مدارک نظام پزشکی و تایید هویت متخصصین جدید</p>
          <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">۳ کاربر فعال</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-2">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
            <Key className="w-4 h-4" />
            <span>اپراتور پشتیبانی و تیکت</span>
          </div>
          <p className="text-xs text-slate-500">پاسخ به تیکت‌های بیماران و رسیدگی به مشکلات اتصال اتاق مشاوره</p>
          <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">۸ کاربر فعال</div>
        </div>
      </div>
    </div>
  );
}
