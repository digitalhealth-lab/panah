"use client";

import React, { useState, useEffect } from 'react';
import { CalendarDays, ChevronLeft, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppointmentService, APPOINTMENTS_UPDATED_EVENT } from '../../../src/services/appointmentService';
import PatientAppointmentCard from '../../../src/components/patient/PatientAppointmentCard';
import { toPersianDigits } from '../../../src/utils/formatters';

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState(() => {
    return AppointmentService.getAppointments('all');
  });
  const [isLoading, setIsLoading] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const list = await AppointmentService.fetchAppointments('all');
      setAppointments(list);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const handleUpdate = () => {
      setAppointments(AppointmentService.getAppointments('all'));
    };

    window.addEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);

    // Revalidation polling for multi-tab sync
    const interval = setInterval(handleUpdate, 30000);

    return () => {
      window.removeEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="space-y-6 font-rokh text-slate-900 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            نوبت‌های مشاوره آنلاین
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            مشاهده وضعیت نوبت‌های فعال، رزرو نوبت جدید و ورود به اتاق مشاوره تصویری گوگل میت
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadData}
            className="h-11 px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="به‌روزرسانی نوبت‌ها از دیتابیس"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-700' : ''}`} />
            <span>به‌روزرسانی</span>
          </button>

          <Link
            to="/doctors"
            className="h-11 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors shrink-0 cursor-pointer"
          >
            <span>رزرو نوبت جدید</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        {appointments.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <CalendarDays className="w-7 h-7" />
            </div>
            <div className="text-base font-bold text-slate-800">
              شما در حال حاضر هیچ نوبت ثبت‌شده‌ای ندارید
            </div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              برای رزرو مشاوره تصویری یا تلفنی با پزشکان متخصص، از بخش پزشکان سامانه اقدام نمایید.
            </p>
            <Link
              to="/doctors"
              className="inline-flex h-10 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold items-center gap-2 transition-colors cursor-pointer"
            >
              مشاهده لیست پزشکان
            </Link>
          </div>
        ) : (
          appointments.map((apt) => (
            <PatientAppointmentCard key={apt.id} appointment={apt} />
          ))
        )}
      </div>
    </div>
  );
}
