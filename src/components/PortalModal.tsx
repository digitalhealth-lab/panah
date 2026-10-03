import React, { useState } from 'react';
import {
  Heart,
  Stethoscope,
  Shield,
  Video,
  VideoOff,
  Mic,
  PhoneCall,
  Pill,
  Clock,
  CheckCircle2,
  Users,
  Activity,
  FileText,
  AlertTriangle,
  UserCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import { MOCK_PATIENT, MOCK_DOCTOR, MOCK_MEDICATIONS } from '../data/mockData';

interface PortalModalProps {
  portal: 'patient' | 'doctor' | 'admin' | 'login' | null;
  onClose: () => void;
  onSelectPortal: (portal: 'patient' | 'doctor' | 'admin') => void;
}

export const PortalModal: React.FC<PortalModalProps> = ({
  portal,
  onClose,
  onSelectPortal,
}) => {
  const [isInCall, setIsInCall] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'meds' | 'vitals'>('overview');

  if (!portal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-6 text-right max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 left-5 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-lg transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 1. LOGIN / SELECTION MODAL */}
        {portal === 'login' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <UserCheck className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900">ورود به درگاه‌های پناه</h3>
                <p className="text-slate-600 text-sm">
                  لطفاً نقش کاربری خود را انتخاب کنید (جهت مشاهده پیش‌نمایش در فاز ۱):
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <button
                type="button"
                onClick={() => onSelectPortal('patient')}
                className="p-5 rounded-2xl border-2 border-teal-600 bg-teal-50/60 hover:bg-teal-100 text-right space-y-3 transition-colors group"
              >
                <div className="w-12 h-12 rounded-xl bg-teal-700 text-white flex items-center justify-center">
                  <Heart className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-black text-lg text-teal-900">سالمند یا بیمار</div>
                  <div className="text-xs text-teal-700 mt-1">
                    طراحی درشت‌خط، ویزیت ویدیویی و یادآور دارو
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectPortal('doctor')}
                className="p-5 rounded-2xl border-2 border-slate-200 hover:border-sky-600 hover:bg-sky-50 text-right space-y-3 transition-colors group"
              >
                <div className="w-12 h-12 rounded-xl bg-sky-800 text-white flex items-center justify-center">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-black text-lg text-slate-900 group-hover:text-sky-900">
                    پزشک معالج
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    پرونده بالینی، نمودار Adherence و نسخه الکترونیک
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectPortal('admin')}
                className="p-5 rounded-2xl border-2 border-slate-200 hover:border-slate-800 hover:bg-slate-50 text-right space-y-3 transition-colors group"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-black text-lg text-slate-900">سرپرست خانواده / مدیر</div>
                  <div className="text-xs text-slate-500 mt-1">
                    پایش والدین، هشدارهای پیامکی و مدیریت ویزیت‌ها
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* 2. PATIENT PORTAL PREVIEW */}
        {portal === 'patient' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xl">
                  ح
                </div>
                <div>
                  <div className="text-xs font-bold text-teal-800">پیش‌نمایش درگاه سالمند</div>
                  <h3 className="text-2xl font-black text-slate-900">
                    سلام، {MOCK_PATIENT.fullName} عزیز
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600">همراه معرفی‌شده:</span>
                <span className="text-xs font-bold text-slate-900">
                  {MOCK_PATIENT.emergencyContact.name}
                </span>
              </div>
            </div>

            {/* Video Call Simulator for Senior */}
            <div className="rounded-3xl bg-slate-900 text-white p-6 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <div className="text-xs text-teal-400 font-bold">اتاق ویزیت ویدیویی مستقیم</div>
                  <div className="text-xl font-black">{MOCK_DOCTOR.name}</div>
                  <div className="text-xs text-slate-300">{MOCK_DOCTOR.specialty}</div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsInCall(!isInCall)}
                    className={`h-12 px-6 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                      isInCall
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {isInCall ? (
                      <>
                        <VideoOff className="w-5 h-5" />
                        <span>پایان ویزیت</span>
                      </>
                    ) : (
                      <>
                        <Video className="w-5 h-5" />
                        <span>شروع ویزیت تصویری</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {isInCall ? (
                <div className="rounded-2xl bg-slate-800 p-8 text-center space-y-4 border border-teal-500/40">
                  <div className="w-20 h-20 rounded-full bg-teal-800 text-teal-100 flex items-center justify-center font-bold text-2xl mx-auto animate-pulse">
                    د.م
                  </div>
                  <div className="space-y-1">
                    <div className="text-lg font-bold text-white">ارتباط تصویری برقرار است</div>
                    <div className="text-xs text-emerald-400 font-semibold">
                      کیفیت تصویر: عالی (بدون تاخیر شبکه ملی سلامت)
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 max-w-md mx-auto">
                    پزشک معالج پرونده فشار خون و قند شما را مشاهده می‌کند. صدای شما و تصویر به
                    صورت امن در حال مخابره است.
                  </p>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-slate-300">
                  پزشک شما آماده ویزیت است. تنها با فشردن دکمه سبز رنگ بالا بدون نیاز به هرگونه کد
                  یا تنظیمات، ارتباط برقرار می‌شود.
                </p>
              )}
            </div>

            {/* Quick Senior Health Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200">
                <div className="text-xs text-teal-800 font-bold">آخرین فشار خون ثبت شده</div>
                <div className="text-2xl font-black text-teal-950 mt-1">
                  {MOCK_PATIENT.bloodPressure}
                </div>
                <div className="text-xs text-teal-700 mt-0.5">وضعیت: نرمال و پایدار</div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="text-xs text-emerald-800 font-bold">میزان قند خون ناشتا</div>
                <div className="text-2xl font-black text-emerald-950 mt-1">
                  {MOCK_PATIENT.bloodSugar} میلی‌گرم
                </div>
                <div className="text-xs text-emerald-700 mt-0.5">تحت کنترل با متفورمین</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-600 font-bold">پایبندی دارویی ماهانه</div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {MOCK_PATIENT.adherenceRate}٪
                </div>
                <div className="text-xs text-emerald-700 font-bold mt-0.5">عالی (کمترین خطا)</div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
              >
                بستن پنجره
              </button>
            </div>
          </div>
        )}

        {/* 3. DOCTOR PORTAL PREVIEW */}
        {portal === 'doctor' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-xl">
                  <Stethoscope className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-xs font-bold text-sky-800">پیش‌نمایش میز کار پزشک معالج</div>
                  <h3 className="text-2xl font-black text-slate-900">{MOCK_DOCTOR.name}</h3>
                </div>
              </div>
              <div className="text-xs text-slate-500 font-medium">
                شماره نظام پزشکی: <span className="font-bold text-slate-800">{MOCK_DOCTOR.medicalCode}</span>
              </div>
            </div>

            {/* Clinical Overview */}
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-sky-50 p-4 rounded-2xl border border-sky-200">
                <div>
                  <div className="text-xs font-bold text-sky-900">بیمار حاضر در صف انتظار:</div>
                  <div className="text-lg font-bold text-slate-900">
                    {MOCK_PATIENT.fullName} (سن: {MOCK_PATIENT.age} سال)
                  </div>
                  <div className="text-xs text-slate-600">
                    علت مراجعه: بررسی دوره‌ای فشار خون و تمدید نسخه متفورمین
                  </div>
                </div>

                <div className="text-left">
                  <div className="text-xs text-slate-500">شاخص Adherence</div>
                  <div className="text-2xl font-black text-emerald-700">
                    {MOCK_PATIENT.adherenceRate}٪
                  </div>
                </div>
              </div>

              {/* Patient Active Medications Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="bg-slate-100 px-4 py-3 font-bold text-sm text-slate-800">
                  نسخه دارویی فعال و میزان مصرف
                </div>
                <div className="divide-y divide-slate-200 text-sm">
                  {MOCK_MEDICATIONS.map((med) => (
                    <div
                      key={med.id}
                      className="p-3.5 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{med.farsiName}</div>
                        <div className="text-xs text-slate-500">{med.instructions}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs px-2.5 py-1 rounded bg-teal-50 text-teal-800 font-semibold">
                          {med.timing}
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            med.taken ? 'text-emerald-700 bg-emerald-50' : 'text-amber-700 bg-amber-50'
                          }`}
                        >
                          {med.taken ? 'امروز مصرف شد' : 'در انتظار مصرف'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
              >
                بستن پنجره
              </button>
            </div>
          </div>
        )}

        {/* 4. ADMIN & GUARDIAN PORTAL PREVIEW */}
        {portal === 'admin' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xl">
                  <Shield className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-700">پیش‌نمایش درگاه مدیریت و خانواده</div>
                  <h3 className="text-2xl font-black text-slate-900">
                    داشبورد نظارت بر سلامت والدین
                  </h3>
                </div>
              </div>
            </div>

            {/* Monitoring Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs text-slate-500">سالمند تحت سرپرستی</div>
                <div className="text-lg font-bold text-slate-900">{MOCK_PATIENT.fullName}</div>
                <div className="text-xs text-emerald-700 font-medium">ساکن تهران · دستگاه متصل است</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs text-slate-500">وضعیت اعلان‌های پیامکی</div>
                <div className="text-lg font-bold text-slate-900">فعال (شماره ۰۹۱۲***۶۷۸۹)</div>
                <div className="text-xs text-slate-500">ارسال پیامک در صورت تاخیر بیش از ۴۵ دقیقه</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs text-slate-500">نوبت ویزیت بعدی</div>
                <div className="text-lg font-bold text-slate-900">{MOCK_DOCTOR.name}</div>
                <div className="text-xs text-teal-700 font-semibold">{MOCK_DOCTOR.nextAvailableSlot}</div>
              </div>
            </div>

            {/* Recent Activity Log */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="bg-slate-100 px-4 py-3 font-bold text-sm text-slate-800">
                گزارش رویدادهای اخیر (Activity Log)
              </div>
              <div className="divide-y divide-slate-100 text-sm">
                <div className="p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>تایید مصرف قرص متفورمین ۵۰۰ توسط حاج احمد آقا</span>
                  </div>
                  <span className="text-xs text-slate-400">ساعت ۰۸:۱۵ صبح</span>
                </div>
                <div className="p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-sky-600" />
                    <span>هماهنگی خودکار نوبت ویزیت آنلاین با دکتر مریم رضایی</span>
                  </div>
                  <span className="text-xs text-slate-400">دیروز ساعت ۱۸:۳۰</span>
                </div>
                <div className="p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-teal-600" />
                    <span>ثبت فشار خون ۱۲/۸ (عالی)</span>
                  </div>
                  <span className="text-xs text-slate-400">دیروز ساعت ۰۹:۰۰</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
              >
                بستن پنجره
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
