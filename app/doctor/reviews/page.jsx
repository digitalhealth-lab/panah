"use client";

import React from 'react';
import { Star, MessageCircle, ThumbsUp } from 'lucide-react';

export default function DoctorReviewsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          نظرات و بازخوردهای مراجعین
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          دیدگاه‌های ثبت‌شده توسط سالمندان و خانواده‌های آن‌ها پس از جلسات مشاوره
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-4">
        {[
          { name: 'فرزند حاج احمد رضایی', comment: 'خانم دکتر با حوصله بسیار زیاد به شرح حال پدرم گوش دادند و داروهای قبلی که تداخل داشت رو اصلاح کردند. خدا خیرتون بده.', date: 'دیروز', rating: 5 },
          { name: 'زهرا سادات حسینی', comment: 'بسیار پزشک دلسوز و متعهدی هستند. مشاوره تصویری به راحتی با گوشی برگزار شد.', date: '۳ روز پیش', rating: 5 },
        ].map((rev, idx) => (
          <div key={idx} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{rev.name}</span>
                <span className="text-xs text-slate-400">• {rev.date}</span>
              </div>
              <div className="flex items-center gap-0.5 text-amber-500">
                {[...Array(rev.rating)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
