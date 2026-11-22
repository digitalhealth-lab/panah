"use client";

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Pill,
  CheckCircle2,
  ChevronLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppointmentService, APPOINTMENTS_UPDATED_EVENT } from '../../../src/services/appointmentService';
import PatientAppointmentCard from '../../../src/components/patient/PatientAppointmentCard';
import { getSession } from '../../../src/utils/auth';

export default function PatientDashboard() {
  const session = getSession();
  const patientName = session?.name || 'حاج احمد رضایی';
  const [appointments, setAppointments] = useState(() => AppointmentService.getAppointments('all'));

  useEffect(() => {
    AppointmentService.fetchAppointments('all').then(setAppointments);

    const handleUpdate = () => {
      setAppointments(AppointmentService.getAppointments('all'));
    };

    window.addEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);
    };
  }, []);

  const activeAppointment = appointments.find((a) => a.status !== 'cancelled') || appointments[0];

  return (
    <div className="space-y-6 sm:space-y-8 font-rokh text-slate-900">
      {/* 1. Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-800 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-md shadow-emerald-950/10">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>پرونده سلامت هوشمند سالمندان</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            خوش آمدید، {patientName} عزیز
          </h2>
          <p className="text-emerald-100/90 text-sm max-w-xl leading-relaxed">
            نوبت‌های مشاوره، پایش داروهای روزانه و توصیه‌های پزشکان متخصص شما در این سامانه با دسترسی آسان ثبت شده است.
          </p>
        </div>

        <Link
          to="/#doctors"
          className="h-12 px-5 rounded-2xl bg-white text-emerald-900 hover:bg-emerald-50 text-sm font-bold flex items-center gap-2 transition-all shadow-sm shrink-0 self-stretch sm:self-auto justify-center"
        >
          <span>رزرو مشاوره آنلاین</span>
          <ChevronLeft className="w-4 h-4" />
        </Link>
      </div>

      {/* 2. Google Meet Integrated Appointment Card */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-black text-slate-900">
            نوبت مشاوره تصویری فعال شما
          </h3>
          <Link
            to="/patient/appointments"
            className="text-xs font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1"
          >
            <span>مشاهده همه نوبت‌ها</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
        {activeAppointment ? (
          <PatientAppointmentCard appointment={activeAppointment} />
        ) : (
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] space-y-3">
            <p className="text-sm font-bold text-slate-700">هیچ نوبت فعالی ثبت نشده است.</p>
            <Link
              to="/doctors"
              className="inline-flex h-10 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold items-center gap-2 transition-colors cursor-pointer"
            >
              رزرو مشاوره آنلاین
            </Link>
          </div>
        )}
      </div>

      {/* 3. Daily Pill Reminder Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2.5">
            <Pill className="w-5 h-5 text-emerald-700" />
            <span>یادآور مصرف داروهای امروز</span>
          </h3>
          <Link
            to="/patient/medications"
            className="text-xs font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1 transition-colors"
          >
            <span>مشاهده و مدیریت کامل داروها</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-sm font-bold text-slate-900">قرص متفورمین ۵۰۰ (کنترل قند)</div>
              <div className="text-xs text-slate-500">همراه با ناهار - ۱ عدد با آب فراوان</div>
            </div>
            <span className="text-xs text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-xl font-bold border border-emerald-100 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>مصرف شد</span>
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-sm font-bold text-slate-900">قرص لوزارتان ۲۵ (فشار خون)</div>
              <div className="text-xs text-slate-500">ساعت ۲۰:۰۰ شب - ۱ عدد پس از شام</div>
            </div>
            <span className="text-xs text-amber-800 bg-amber-50 px-2.5 py-1 rounded-xl font-bold border border-amber-200/80">
              یادآوری ساعت ۲۰:۰۰
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
