"use client";

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  TrendingUp,
  Users,
  Star,
  ChevronLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { MOCK_APPOINTMENTS } from '../../../src/data/mockData';
import DoctorAppointmentRow from '../../../src/components/doctor/DoctorAppointmentRow';
import {
  AppointmentService,
  APPOINTMENTS_UPDATED_EVENT,
} from '../../../src/services/appointmentService';
import { toPersianDigits } from '../../../src/utils/formatters';
import { getSession } from '../../../src/utils/auth';

export default function DoctorDashboard() {
  const session = getSession();
  const doctorId = session?.doctorId || 'doc-001';
  const doctorName = session?.name || 'دکتر مریم رضایی';

  const [appointments, setAppointments] = useState(() => {
    try {
      AppointmentService.init(doctorId);
      return AppointmentService.getAppointments(doctorId, { timeframe: 'all' });
    } catch {
      return MOCK_APPOINTMENTS;
    }
  });

  useEffect(() => {
    AppointmentService.fetchAppointments(doctorId, { timeframe: 'all' }).then(setAppointments);

    const handleUpdate = () => {
      try {
        const list = AppointmentService.getAppointments(doctorId, { timeframe: 'all' });
        setAppointments(list);
      } catch (err) {
        console.error(err);
      }
    };

    window.addEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);
    };
  }, [doctorId]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayAppointments = appointments.filter(
    (a) => a.date === todayStr && a.status !== 'cancelled'
  );
  const displayQueue = todayAppointments.length > 0 ? todayAppointments : appointments.slice(0, 3);
  const uniquePatientsCount = new Set(
    appointments.filter((a) => a.status !== 'cancelled').map((a) => a.patientPhone || a.patientName)
  ).size;

  return (
    <div className="space-y-6 font-rokh text-slate-900">
      {/* 1. Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-[0_4px_24px_rgba(13,148,136,0.12)]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-teal-100 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>مطب ابری فعال • اتصال به شبکه سلامت پناه</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            پیشخوان مشاوره {doctorName}
          </h2>
          <p className="text-teal-100/90 text-sm max-w-xl leading-relaxed">
            امروز {toPersianDigits(todayAppointments.length)} نوبت در تقویم کاری شما ثبت شده است. مراجعین و جلسات در دسترس شما قرار دارند.
          </p>
        </div>

        <Link
          to="/doctor/appointments"
          className="h-11 px-5 rounded-xl bg-white text-teal-900 hover:bg-teal-50 text-xs font-bold flex items-center gap-2 transition-all shadow-xs shrink-0 self-stretch sm:self-auto justify-center cursor-pointer"
        >
          <span>مشاهده تقویم و نوبت‌ها</span>
          <ChevronLeft className="w-4 h-4" />
        </Link>
      </div>

      {/* 2. Key SaaS Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1.5">
            <span>مشاوره‌های امروز</span>
            <Calendar className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {toPersianDigits(todayAppointments.length)} نوبت
          </div>
          <div className="text-[11px] text-teal-700 font-medium mt-1">
            {toPersianDigits(todayAppointments.filter((a) => a.type === 'video').length)} تصویری،{' '}
            {toPersianDigits(todayAppointments.filter((a) => a.type !== 'video').length)} تلفنی/سایر
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1.5">
            <span>بیماران تحت پایش</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {toPersianDigits(uniquePatientsCount || appointments.length)} سالمند
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">پایش فشار خون و قند</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1.5">
            <span>درآمد ماه جاری</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">۲۸.۴ م.ت</div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">تسویه شده در ۲۴ ساعت</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1.5">
            <span>رضایت مراجعین</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600">۴.۹ ★</div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">از ۱,۴۲۰ بازخورد ثبت‌شده</div>
        </div>
      </div>

      {/* 3. Today's Appointments Queue */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-teal-700" />
            <h3 className="text-base font-black text-slate-900">
              نوبت‌های در صف مشاوره امروز
            </h3>
          </div>
          <span className="text-xs text-teal-800 bg-teal-50 px-3 py-1 rounded-full font-bold border border-teal-100">
            امروز - مهر ۱۴۰۵
          </span>
        </div>

        <div className="space-y-3">
          {displayQueue.map((apt) => (
            <DoctorAppointmentRow key={apt.id} appointment={apt} />
          ))}
        </div>
      </div>
    </div>
  );
}
