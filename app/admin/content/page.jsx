"use client";

import React from 'react';
import { FileText, Plus, Eye, Edit } from 'lucide-react';

export default function AdminContentPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            دانشنامه سلامت و مقالات آموزشی
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            مدیریت مقالات علمی پیرامون سلامت سالمندان، دستورالعمل‌های تغذیه و پیشگیری از کهولت
          </p>
        </div>

        <button
          type="button"
          className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>انتشار مقاله جدید</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-3">
        {[
          { title: 'روش‌های علمی کنترل فشار خون در سنین بالای ۶۵ سال', author: 'دکتر مریم رضایی', views: '۲,۴۵۰ بازدید', date: '۲ روز پیش' },
          { title: 'نشانه‌های اولیه زوال عقل و راهکارهای تقویت حافظه سالمندان', author: 'دکتر علیرضا صادقی', views: '۴,۱۲۰ بازدید', date: '۵ روز پیش' },
        ].map((art, idx) => (
          <div key={idx} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-slate-900">{art.title}</div>
              <div className="text-xs text-slate-500 mt-0.5">نویسنده: {art.author} • {art.views} • {art.date}</div>
            </div>
            <button
              type="button"
              className="h-9 px-3 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-colors"
            >
              ویرایش
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
