"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Pill,
  CheckCircle,
  CheckCircle2,
  Bell,
  Clock,
  Sun,
  Moon,
  SunMedium,
  RotateCcw,
  Sparkles,
  Info,
  Calendar,
  AlertCircle,
  XCircle,
  FileText,
  Filter,
  X,
  ChevronLeft,
  Loader2,
  ShieldCheck,
  Stethoscope,
  Check,
} from 'lucide-react';
import { toPersianDigits } from '@/src/utils/formatters';
import { formatPersianDate } from '@/src/utils/jalaliDate';
import { api } from '@/src/services/apiClient';

/**
 * Initial Medications Mock Data for Elderly Patient Today's Schedule
 */
const initialMedications = [
  {
    id: 'med-01',
    name: 'پنتوپرازول ۴۰ میلی‌گرم',
    instruction: 'نیم ساعت پیش از صبحانه ناشتا با یک لیوان کامل آب',
    time: '۰۸:۰۰',
    period: 'صبح',
    smsReminder: true,
    status: 'taken', // 'pending' | 'taken' | 'missed'
    doctorName: 'دکتر مریم رضایی',
    category: 'کنترل اسید معده',
  },
  {
    id: 'med-02',
    name: 'لووتیروکسین ۵۰ میکروگرم',
    instruction: 'صبح‌ها با معده خالی، حداقل نیم ساعت قبل از مصرف صبحانه',
    time: '۰۸:۱۵',
    period: 'صبح',
    smsReminder: true,
    status: 'taken',
    doctorName: 'دکتر مریم رضایی',
    category: 'هورمون تیروئید',
  },
  {
    id: 'med-03',
    name: 'قرص متفورمین ۵۰۰',
    instruction: 'همراه با ناهار با یک لیوان کامل آب (برای پیشگیری از افت قند)',
    time: '۱۳:۰۰',
    period: 'ظهر',
    smsReminder: true,
    status: 'pending',
    doctorName: 'دکتر مریم رضایی',
    category: 'کنترل قند خون',
  },
  {
    id: 'med-04',
    name: 'آسپرین ۸۰ میلی‌گرم (پروتکت)',
    instruction: 'بلافاصله پس از صرف ناهار، با آب میل شود و جویده نشود',
    time: '۱۳:۳۰',
    period: 'ظهر',
    smsReminder: true,
    status: 'pending',
    doctorName: 'دکتر مریم رضایی',
    category: 'سلامت قلب و عروق',
  },
  {
    id: 'med-05',
    name: 'قرص لوزارتان ۲۵',
    instruction: 'ساعت ۲۰:۰۰ شب پس از شام، مصرف منظم در ساعت مشخص',
    time: '۲۰:۰۰',
    period: 'شب',
    smsReminder: true,
    status: 'pending',
    doctorName: 'دکتر مریم رضایی',
    category: 'تنظیم فشار خون',
  },
  {
    id: 'med-06',
    name: 'آتورواستاتین ۲۰ میلی‌گرم',
    instruction: 'شبانگاه پیش از خواب با یک لیوان آب',
    time: '۲۲:۳۰',
    period: 'شب',
    smsReminder: true,
    status: 'pending',
    doctorName: 'دکتر مریم رضایی',
    category: 'تنظیم چربی خون',
  },
];

/**
 * Period configurations with Persian labels and matching icons
 */
const PERIOD_SECTIONS = [
  {
    id: 'صبح',
    title: 'وعده دارویی صبحگاه',
    timeRange: '۰۷:۰۰ تا ۱۰:۰۰',
    icon: Sun,
    bgBadge: 'bg-amber-50 text-amber-800 border-amber-200/80',
    iconColor: 'text-amber-600',
  },
  {
    id: 'ظهر',
    title: 'وعده دارویی نیمروز و ظهر',
    timeRange: '۱۲:۳۰ تا ۱۵:۰۰',
    icon: SunMedium,
    bgBadge: 'bg-teal-50 text-teal-800 border-teal-200/80',
    iconColor: 'text-teal-600',
  },
  {
    id: 'شب',
    title: 'وعده دارویی شامگاه و قبل از خواب',
    timeRange: '۱۹:۳۰ تا ۲۳:۰۰',
    icon: Moon,
    bgBadge: 'bg-indigo-50 text-indigo-800 border-indigo-200/80',
    iconColor: 'text-indigo-600',
  },
];

export default function PatientMedicationsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const doctorIdParam = searchParams.get('doctorId') || '';
  const appointmentIdParam = searchParams.get('appointmentId') || '';
  const doctorNameParam = searchParams.get('doctorName') || '';

  const isFiltered = Boolean(doctorIdParam || appointmentIdParam);

  const [medications, setMedications] = useState(initialMedications);
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoadingPrescriptions, setIsLoadingPrescriptions] = useState(false);
  const [prescriptionError, setPrescriptionError] = useState(null);
  const prescriptionSectionRef = useRef(null);

  /**
   * Fetch Prescriptions for the selected doctor / appointment from SQLite backend
   */
  useEffect(() => {
    let isMounted = true;

    if (!doctorIdParam && !appointmentIdParam) {
      setPrescriptions([]);
      return;
    }

    const fetchPrescriptions = async () => {
      setIsLoadingPrescriptions(true);
      setPrescriptionError(null);

      try {
        const queryParams = new URLSearchParams();
        if (doctorIdParam) queryParams.set('doctorId', doctorIdParam);
        if (appointmentIdParam) queryParams.set('appointmentId', appointmentIdParam);

        const res = await api.get(`/patient/prescriptions?${queryParams.toString()}`);
        if (isMounted) {
          if (res.success && Array.isArray(res.prescriptions)) {
            setPrescriptions(res.prescriptions);
          } else {
            setPrescriptions([]);
          }
        }
      } catch (err) {
        if (isMounted) {
          setPrescriptionError('خطا در دریافت اطلاعات نسخه از پایگاه داده.');
        }
      } finally {
        if (isMounted) {
          setIsLoadingPrescriptions(false);
        }
      }
    };

    fetchPrescriptions();

    return () => {
      isMounted = false;
    };
  }, [doctorIdParam, appointmentIdParam]);

  /**
   * Smoothly scroll to the prescription section when arriving with filters
   */
  useEffect(() => {
    if (isFiltered && prescriptionSectionRef.current) {
      prescriptionSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [isFiltered, isLoadingPrescriptions]);

  /**
   * Resolve Doctor Display Name
   */
  const activeDoctorName = useMemo(() => {
    if (doctorNameParam) return doctorNameParam;
    if (prescriptions.length > 0 && prescriptions[0].doctorName) {
      return prescriptions[0].doctorName;
    }
    if (doctorIdParam === 'doc-001' || doctorIdParam === 'doc-1') {
      return 'دکتر مریم رضایی';
    }
    return 'پزشک متخصص';
  }, [doctorNameParam, prescriptions, doctorIdParam]);

  /**
   * Reset / Clear Filter handler (Show All Medications)
   */
  const handleClearFilter = () => {
    router.push('/patient/medications');
  };

  /**
   * Handle Medication Status Change (Elderly-friendly toggle)
   */
  const handleStatusChange = (id, newStatus) => {
    setMedications((prevMedications) =>
      prevMedications.map((med) =>
        med.id === id ? { ...med, status: newStatus } : med
      )
    );
  };

  /**
   * Daily Progress Metrics
   */
  const totalCount = medications.length;
  const takenCount = medications.filter((m) => m.status === 'taken').length;
  const progressPercent = Math.round((takenCount / totalCount) * 100);
  const isAllTaken = takenCount === totalCount && totalCount > 0;

  // Active primary prescription to display
  const primaryPrescription = prescriptions[0] || null;

  return (
    <div className="space-y-6 sm:space-y-8 font-rokh text-slate-900 select-none pb-12" dir="rtl">
      {/* 1. Page Header & Elderly Motivation Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold mb-1">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>پرونده دارویی هوشمند و پایش مصرف سالمندان</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            برنامه دارویی و نسخه‌های من
          </h2>
          <p className="text-sm text-slate-600 mt-1 font-medium">
            داروهای تجویز شده توسط پزشک متخصص، ساعت مصرف و تایید یک‌کلیکی مصرف قرص
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white px-3.5 py-2 rounded-2xl border border-slate-100 shadow-2xs">
          <Calendar className="w-4 h-4 text-emerald-700" />
          <span>امروز: ۲۴ مهر ۱۴۰۵</span>
        </div>
      </div>

      {/* 2. DEDICATED PRESCRIPTION BANNER (Triggered when doctorId or appointmentId is present) */}
      {isFiltered && (
        <div ref={prescriptionSectionRef} className="space-y-4">
          {isLoadingPrescriptions ? (
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-3xl p-7 text-center flex items-center justify-center gap-3 text-emerald-900 font-bold shadow-sm">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-700" />
              <span>در حال بارگذاری نسخه و داروهای تجویز شده...</span>
            </div>
          ) : prescriptionError ? (
            <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-rose-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <span className="text-sm font-bold">{prescriptionError}</span>
              </div>
              <button
                type="button"
                onClick={handleClearFilter}
                className="px-3.5 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-800 hover:bg-rose-100 text-xs font-bold transition-colors cursor-pointer"
              >
                نمایش همه داروها
              </button>
            </div>
          ) : primaryPrescription ? (
            <div className="bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/20 border border-emerald-700/60 space-y-6">
              {/* Top Row: Doctor info + Show All CTA */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-xs flex items-center justify-center text-emerald-300 border border-white/20 shrink-0 shadow-inner">
                    <FileText className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                        نسخه الکترونیک رسمی تأمین اجتماعی
                      </span>
                      {(primaryPrescription.tracking_code || primaryPrescription.trackingCode) && (
                        <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-white border border-white/10">
                          کد رهگیری: {primaryPrescription.tracking_code || primaryPrescription.trackingCode}
                        </span>
                      )}
                      {primaryPrescription.head_eprsc_id && (
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-emerald-100 border border-white/10">
                          شناسه سرنسخه: {primaryPrescription.head_eprsc_id}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                      نسخه و خدمات تجویز شده توسط {primaryPrescription.doctorName || activeDoctorName}
                    </h3>
                    <p className="text-xs sm:text-sm text-emerald-100/80 mt-0.5 font-medium">
                      {primaryPrescription.doctorSpecialty || 'فوق‌تخصص بیماری‌های قلب و عروق سالمندان'}
                      {primaryPrescription.createdAt && (
                        <span> • ثبت شده در تاریخ {formatPersianDate(primaryPrescription.createdAt, 'full')}</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Show All Medications / Clear Filter CTA Button */}
                <button
                  type="button"
                  onClick={handleClearFilter}
                  className="h-12 px-5 rounded-2xl bg-white text-emerald-950 hover:bg-emerald-50 text-xs sm:text-sm font-black flex items-center gap-2 transition-all shadow-md shrink-0 cursor-pointer self-stretch sm:self-auto justify-center active:scale-[0.98]"
                >
                  <X className="w-4 h-4 text-emerald-800" />
                  <span>نمایش همه داروها</span>
                </button>
              </div>

              {/* Tamin Insurance Coverage & Financial Breakdown */}
              {(primaryPrescription.insurance_share_price || primaryPrescription.total_request_price) && (
                <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-100">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>پوشش بیمه سازمان تأمین اجتماعی (۷۰٪ اعمال شده):</span>
                    <strong className="font-mono text-white font-bold">
                      {toPersianDigits((primaryPrescription.insurance_share_price || 0).toLocaleString())} ریال
                    </strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>فرانشیز سهم بیمار (۳۰٪):</span>
                    <strong className="font-mono text-emerald-200 font-bold">
                      {toPersianDigits((primaryPrescription.patient_amount || 0).toLocaleString())} ریال
                    </strong>
                  </div>
                </div>
              )}

              {/* Diagnosis and Doctor's Clinical Note */}
              {primaryPrescription.diagnosis && (
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-xs sm:text-sm leading-relaxed text-emerald-50 flex items-start gap-3">
                  <Stethoscope className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black text-emerald-200 ml-1">تشخیص و توصیه بالینی پزشک:</span>
                    <span>{primaryPrescription.diagnosis}</span>
                  </div>
                </div>
              )}

              {/* Prescribed Medications Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-200 px-1">
                  <span>داروهای تجویز شده در این نسخه ({toPersianDigits(primaryPrescription.items?.length || 0)} قلم):</span>
                  <span className="text-[11px] text-emerald-300 font-normal">تطبیق داده شده با دارونامه رسمی ایران</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {primaryPrescription.items?.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="bg-white rounded-2xl p-5 text-slate-900 border border-slate-100 shadow-md space-y-3.5 hover:shadow-lg transition-shadow"
                    >
                      {/* Drug Header: Name, Form & Dosage */}
                      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold shrink-0 border border-emerald-100">
                            <Pill className="w-6 h-6" />
                          </div>
                          <div>
                            <h4 className="text-base font-bold text-slate-900">
                              {item.nameFa || item.name}
                            </h4>
                            {item.nameEn && (
                              <span className="text-xs font-sans text-slate-400 block font-normal">
                                {item.nameEn}
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="text-xs font-bold px-3 py-1 rounded-xl bg-teal-50 text-teal-800 border border-teal-100 shrink-0">
                          {item.dosage || 'دوز استاندارد'}
                        </span>
                      </div>

                      {/* Frequency and Timing Info Badges */}
                      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-slate-400 block text-[10px]">نحوه و تکرار مصرف:</span>
                          <span className="font-bold text-slate-800">{item.frequency || 'طبق دستور پزشک'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">زمان مصرف:</span>
                          <span className="font-bold text-slate-800">{item.timing || 'بعد از غذا'}</span>
                        </div>
                      </div>

                      {/* Clinical Note & Total Quantity */}
                      <div className="flex items-center justify-between text-xs text-slate-700 pt-1">
                        <div className="leading-relaxed flex-1 ml-2">
                          <span className="text-slate-400">دستور مصرف: </span>
                          <span className="font-bold text-slate-900">
                            {item.note || item.instructions || 'مصرف منظم طبق زمان‌بندی'}
                          </span>
                        </div>
                        {item.quantity && (
                          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 shrink-0">
                            {toPersianDigits(item.quantity)} {item.form || 'عدد'}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Graceful Empty State when no prescription found for this visit */
            <div className="bg-amber-50/80 border border-amber-200/90 rounded-3xl p-6 sm:p-8 text-amber-950 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
                    <Info className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-amber-900">
                      نسخه و داروهای تجویز شده توسط {activeDoctorName}
                    </h3>
                    <p className="text-xs sm:text-sm text-amber-800 mt-1 leading-relaxed">
                      هنوز نسخه الکترونیکی جدیدی توسط پزشک برای این نوبت ثبت نشده است. به محض ثبت نسخه توسط پزشک، اقلام در این بخش به صورت رسمی نمایش داده خواهند شد.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClearFilter}
                  className="h-11 px-5 rounded-2xl bg-white border border-amber-200 text-amber-900 hover:bg-amber-100/80 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shrink-0 self-stretch sm:self-auto justify-center"
                >
                  <X className="w-4 h-4" />
                  <span>نمایش همه داروها</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Visual Progress Card for Elderly Motivation */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold border border-emerald-100 shrink-0">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="text-base sm:text-lg font-black text-slate-900">
                {isAllTaken ? (
                  <span className="text-emerald-700 flex items-center gap-1.5">
                    <span>آفرین! تمام داروهای امروز مصرف شدند</span>
                    <Sparkles className="w-5 h-5 text-amber-500 fill-amber-400" />
                  </span>
                ) : (
                  <span>
                    {toPersianDigits(takenCount)} از {toPersianDigits(totalCount)} دارو مصرف شده است
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                {isAllTaken
                  ? 'شما تمام قرص‌های تجویز شده برای امروز را سر وقت مصرف کردید.'
                  : `${toPersianDigits(totalCount - takenCount)} داروی دیگر برای امروز باقی مانده است.`}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right self-end sm:self-auto">
            <span className="text-2xl font-black font-mono text-emerald-700">
              {toPersianDigits(progressPercent)}٪
            </span>
            <span className="text-xs text-slate-400 block font-sans">تکمیل برنامه</span>
          </div>
        </div>

        {/* Soft Green Animated Progress Bar */}
        <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Filter Status Alert Bar above Daily Schedule when Filtered */}
      {isFiltered && (
        <div className="flex items-center justify-between bg-teal-50 border border-teal-200/90 px-5 py-3 rounded-2xl text-xs sm:text-sm text-teal-900">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-teal-700" />
            <span>
              نشانه‌گذاری داروهای تجویز شده توسط <strong>{activeDoctorName}</strong> در برنامه روزانه
            </span>
          </div>
          <button
            type="button"
            onClick={handleClearFilter}
            className="font-bold text-teal-800 hover:text-teal-950 flex items-center gap-1 cursor-pointer"
          >
            <span>نمایش همه داروها</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4. Chronologically Grouped Medications (صبح، ظهر، شب) */}
      <div className="space-y-8">
        {PERIOD_SECTIONS.map((section) => {
          const sectionMeds = medications.filter((m) => m.period === section.id);
          if (sectionMeds.length === 0) return null;

          const SectionIcon = section.icon;
          const sectionTakenCount = sectionMeds.filter((m) => m.status === 'taken').length;

          return (
            <section key={section.id} className="space-y-4">
              {/* Section Header */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/70">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs ${section.iconColor}`}>
                    <SectionIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      {section.title}
                    </h3>
                    <span className="text-xs text-slate-500 font-medium">
                      بازه معمول مصرف: {section.timeRange}
                    </span>
                  </div>
                </div>

                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${section.bgBadge}`}>
                  {toPersianDigits(sectionTakenCount)} از {toPersianDigits(sectionMeds.length)} مصرف شد
                </span>
              </div>

              {/* Medication Cards in this Period */}
              <div className="grid grid-cols-1 gap-4">
                {sectionMeds.map((med) => {
                  const isTaken = med.status === 'taken';
                  const isMissed = med.status === 'missed';
                  const isPending = med.status === 'pending';
                  const isDoctorMatch =
                    isFiltered &&
                    (med.doctorName === activeDoctorName ||
                      med.doctorName?.includes(activeDoctorName) ||
                      activeDoctorName?.includes(med.doctorName));

                  return (
                    <div
                      key={med.id}
                      className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all ${
                        isDoctorMatch
                          ? 'ring-2 ring-emerald-500/30 border-emerald-300'
                          : isTaken
                          ? 'opacity-70 bg-emerald-50/20 border-emerald-200'
                          : isMissed
                          ? 'border-amber-200 bg-amber-50/20'
                          : 'border-slate-100 hover:shadow-[0_6px_24px_rgba(0,0,0,0.05)]'
                      }`}
                    >
                      {/* Top Row: Drug Name, Pill Icon, and Scheduled Time */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shrink-0 transition-colors ${
                              isTaken
                                ? 'bg-emerald-100 text-emerald-800'
                                : isMissed
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-teal-50 text-teal-700'
                            }`}
                          >
                            <Pill className="w-6 h-6" />
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-lg font-bold text-slate-800">
                                {med.name}
                              </h4>
                              {isDoctorMatch && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-md border border-teal-200">
                                  <Check className="w-3 h-3 text-teal-700" />
                                  <span>تجویز این پزشک</span>
                                </span>
                              )}
                              {isTaken && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>تایید شد</span>
                                </span>
                              )}
                              {isMissed && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">
                                  <AlertCircle className="w-3.5 h-3.5" />
                                  <span>ثبت عدم مصرف</span>
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-slate-500 font-medium mt-0.5 block">
                              دسته‌بندی: {med.category} • تجویز {med.doctorName}
                            </span>
                          </div>
                        </div>

                        {/* Scheduled Time Badge */}
                        <div className="flex items-center gap-2">
                          <div className="text-teal-700 font-semibold bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-100 flex items-center gap-1.5 text-xs sm:text-sm">
                            <Clock className="w-4 h-4 text-teal-600" />
                            <span>ساعت {med.time}</span>
                          </div>
                        </div>
                      </div>

                      {/* Middle Row: Instruction & SMS Reminder Alert Badge */}
                      <div className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm">
                        <div className="text-slate-700 leading-relaxed font-bold">
                          <span className="text-slate-400 font-normal">دستور مصرف: </span>
                          <span className="text-slate-900">{med.instruction}</span>
                        </div>

                        {med.smsReminder && (
                          <div className="text-[11px] text-indigo-700 bg-indigo-50 px-2.5 py-1.5 rounded-xl border border-indigo-100 flex items-center gap-1.5 font-bold shrink-0">
                            <Bell className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                            <span>یادآور پیامکی فعال</span>
                          </div>
                        )}
                      </div>

                      {/* Bottom Action Area (Large Tap Targets Crucial for Elderly) */}
                      <div className="pt-2">
                        {isPending && (
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            {/* Massive Primary CTA Button: Taken */}
                            <button
                              type="button"
                              onClick={() => handleStatusChange(med.id, 'taken')}
                              className="h-14 sm:h-16 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-base sm:text-lg font-black flex-1 flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/10 active:scale-[0.98] transition-all cursor-pointer ring-4 ring-emerald-500/10"
                            >
                              <CheckCircle className="w-6 h-6 shrink-0" />
                              <span>مصرف کردم</span>
                            </button>

                            {/* Secondary Button: Missed */}
                            <button
                              type="button"
                              onClick={() => handleStatusChange(med.id, 'missed')}
                              className="h-14 sm:h-16 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-sm sm:text-base font-bold px-6 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <span>نخوردم</span>
                            </button>
                          </div>
                        )}

                        {isTaken && (
                          <div className="flex items-center justify-between gap-3 bg-emerald-50 text-emerald-800 h-14 sm:h-16 px-5 rounded-2xl border border-emerald-200 font-bold text-base">
                            <div className="flex items-center gap-2.5">
                              <CheckCircle className="w-6 h-6 text-emerald-600" />
                              <span>این دارو با موفقیت مصرف شد. سلامت باشید!</span>
                            </div>

                            {/* Undo Button in case of accidental tap */}
                            <button
                              type="button"
                              onClick={() => handleStatusChange(med.id, 'pending')}
                              className="text-xs text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-emerald-200 transition-colors cursor-pointer"
                              title="تغییر وضعیت یا ثبت مجدد"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>تغییر</span>
                            </button>
                          </div>
                        )}

                        {isMissed && (
                          <div className="flex items-center justify-between gap-3 bg-amber-50 text-amber-900 h-14 sm:h-16 px-5 rounded-2xl border border-amber-200 font-bold text-sm">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="w-5 h-5 text-amber-600" />
                              <span>ثبت عدم مصرف در این وعده</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleStatusChange(med.id, 'taken')}
                              className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>الان مصرف کردم</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* 5. Quick Help Footer Note for Elderly */}
      <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-100 flex items-start sm:items-center gap-3 text-xs text-teal-900 leading-relaxed font-medium">
        <Info className="w-5 h-5 text-teal-700 shrink-0 mt-0.5 sm:mt-0" />
        <span>
          در صورت بروز هرگونه حساسیت، سرگیجه یا تداخل دارویی، می‌توانید از بخش «نوبت‌های من» با دکتر مریم رضایی تماس تصویری برقرار کنید یا به همراه خود اطلاع دهید.
        </span>
      </div>
    </div>
  );
}
