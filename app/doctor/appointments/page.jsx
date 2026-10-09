"use client";

import React from 'react';
import { Calendar, ChevronLeft, Plus } from 'lucide-react';
import { MOCK_APPOINTMENTS } from '../../../src/data/mockData';
import DoctorAppointmentRow from '../../../src/components/doctor/DoctorAppointmentRow';
import { toPersianDigits } from '@/src/utils/formatters';

export default function DoctorAppointmentsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            تقویم و نوبت‌های مشاوره
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            مدیریت زمان‌بندی ویزیت‌های تصویری گوگل میت و مشاوره‌های صوتی امروز و روزهای آتی
          </p>
        </div>

        <button
          type="button"
          className="h-10 px-4 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>تنظیم ساعات خالی جدید</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-4">
        <div className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100 flex items-center justify-between">
          <span>نوبت‌های رزرو شده برای امروز (۲۴ مهر ۱۴۰۵)</span>
          <span className="text-xs text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full font-bold">
            {toPersianDigits(MOCK_APPOINTMENTS.length)} نوبت ثبت‌شده در سیستم
          </span>
        </div>

        <div className="space-y-3">
          {MOCK_APPOINTMENTS.map((apt) => (
            <DoctorAppointmentRow key={apt.id} appointment={apt} />
          ))}
        </div>
      </div>
    </div>
  );
}
