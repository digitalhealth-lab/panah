"use client";

import React from 'react';
import { CalendarDays, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MOCK_APPOINTMENTS } from '../../../src/data/mockData';
import PatientAppointmentCard from '../../../src/components/patient/PatientAppointmentCard';

export default function PatientAppointmentsPage() {
  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            نوبت‌های مشاوره و ویزیت آنلاین
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            مشاهده وضعیت نوبت‌های فعال، رزرو نوبت جدید و ورود به اتاق مشاوره تصویری گوگل میت
          </p>
        </div>

        <Link
          to="/#doctors"
          className="h-12 px-5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <span>رزرو نوبت جدید</span>
          <ChevronLeft className="w-4 h-4" />
        </Link>
      </div>

      <div className="space-y-4">
        {MOCK_APPOINTMENTS.map((apt) => (
          <PatientAppointmentCard key={apt.id} appointment={apt} />
        ))}
      </div>
    </div>
  );
}
