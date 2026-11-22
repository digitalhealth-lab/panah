"use client";

import React from 'react';
import { FileText, Download, Eye, Calendar } from 'lucide-react';

export default function PatientRecordsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          پرونده پزشکی و نسخه‌های الکترونیک
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          سوابق مشاوره‌ها، دستورهای دارویی، نتایج آزمایش‌ها و توصیه‌های پزشکان
        </p>
      </div>

      <div className="space-y-3">
        <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">نسخه الکترونیک و چکاپ فشار خون</h3>
              <p className="text-xs text-slate-500 mt-0.5">پزشک صادرکننده: دکتر مریم رضایی • ۱۰ مهر ۱۴۰۵</p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto">
            <button
              type="button"
              className="flex-1 sm:flex-none h-11 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200/80 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>مشاهده نسخه</span>
            </button>
            <button
              type="button"
              className="flex-1 sm:flex-none h-11 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>دانلود PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
