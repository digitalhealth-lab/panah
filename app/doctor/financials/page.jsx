"use client";

import React from 'react';
import { Wallet, TrendingUp, ArrowDownLeft, ArrowUpRight, Download } from 'lucide-react';

export default function DoctorFinancialsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            کیف پول، درآمد و تراکنش‌ها
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            گزارش مالی مشاوره‌های انجام شده، مبالغ تسویه شده و مانده قابل برداشت
          </p>
        </div>

        <button
          type="button"
          className="h-10 px-4 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <ArrowDownLeft className="w-4 h-4" />
          <span>درخواست تسویه آنی</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)]">
          <div className="text-xs font-bold text-slate-400 mb-1">موجودی قابل برداشت</div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700">۱۴,۸۵۰,۰۰۰ تومان</div>
          <div className="text-[11px] text-slate-400 mt-1">شماره شبا ثبت شده در سیستم</div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)]">
          <div className="text-xs font-bold text-slate-400 mb-1">درآمد ماه جاری</div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">۲۸,۴۰۰,۰۰۰ تومان</div>
          <div className="text-[11px] text-teal-600 mt-1">رشد ۱۸٪ نسبت به ماه گذشته</div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)]">
          <div className="text-xs font-bold text-slate-400 mb-1">مجموع مشاوره‌های تسویه شده</div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">۱۴۲ مشاوره</div>
          <div className="text-[11px] text-slate-400 mt-1">با کسر کارمزد پناه</div>
        </div>
      </div>
    </div>
  );
}
