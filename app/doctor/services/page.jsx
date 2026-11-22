"use client";

import React from 'react';
import { ClipboardList, Plus, Check, Clock } from 'lucide-react';

export default function DoctorServicesPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            خدمات درمانی و تعرفه‌ها
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            تعیین هزینه مشاوره تصویری، مشاوره تلفنی و بسته‌های پایش دوره‌ای سالمندان
          </p>
        </div>

        <button
          type="button"
          className="h-10 px-4 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن خدمت جدید</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-3">
        {[
          { title: 'مشاوره تصویری فوق‌تخصصی قلب سالمندان', duration: '۳۰ دقیقه', price: '۳۸۰,۰۰۰ تومان', active: true },
          { title: 'مشاوره تلفنی فوری و تفسیر آزمایش‌ها', duration: '۱۵ دقیقه', price: '۲۲۰,۰۰۰ تومان', active: true },
          { title: 'بسته پایش ماهانه فشار خون و قند سالمندان', duration: '۴ مشاوره در ماه', price: '۱,۱۰۰,۰۰۰ تومان', active: true },
        ].map((srv, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
          >
            <div>
              <div className="text-sm font-bold text-slate-900">{srv.title}</div>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-700" />
                <span>مدت زمان: {srv.duration}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-auto">
              <span className="text-sm font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-xl border border-teal-100">
                {srv.price}
              </span>
              <button
                type="button"
                className="h-9 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors cursor-pointer"
              >
                ویرایش تعرفه
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
