"use client";

import React from 'react';
import { MessageSquare, Send, User } from 'lucide-react';

export default function DoctorConsultationsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          پیام‌ها و مشاوره‌های متنی
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          پاسخگویی به سوالات دارویی، بررسی آزمایش‌های ارسالی بیماران و پیگیری‌های پس از مشاوره
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-4">
        {[
          { name: 'حاج احمد رضایی', message: 'خانم دکتر جواب آزمایش خون جدیدم آماده شد، پیوست کردم لطفا بررسی بفرمایید.', time: '۱۰ دقیقه پیش', unread: true },
          { name: 'همراه زهرا سادات حسینی (دختر بیمار)', message: 'سلام وقت بخیر، مادرم قرص لوزارتان مصرف کرده احساس سرگیجه خفیف داره.', time: '۲ ساعت پیش', unread: true },
        ].map((chat, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-2xl border transition-colors flex items-start justify-between gap-4 ${
              chat.unread
                ? 'bg-teal-50/40 border-teal-200/70'
                : 'bg-slate-50/60 border-slate-100'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{chat.name}</span>
                  {chat.unread && (
                    <span className="text-[10px] text-teal-800 bg-teal-100 px-2 py-0.2 rounded-full font-bold">
                      پیام جدید
                    </span>
                  )}
                  <span className="text-xs text-slate-400">{chat.time}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{chat.message}</p>
              </div>
            </div>

            <button
              type="button"
              className="h-9 px-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>پاسخگویی</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
