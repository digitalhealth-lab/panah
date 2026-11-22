import React from 'react';
import {
  Video,
  Pill,
  CheckCircle2,
  Stethoscope,
  Clock,
  PhoneCall,
  Check,
  ChevronLeft,
} from 'lucide-react';
import { MOCK_PATIENT, MOCK_DOCTOR } from '../data/mockData';
import { toPersianDigits } from '../utils/formatters';

interface SeniorHeroProps {
  onOpenPatientPortal: () => void;
  onOpenMedDemo: () => void;
  onEmergencyAlert: () => void;
}

export const SeniorHero: React.FC<SeniorHeroProps> = ({
  onOpenPatientPortal,
  onOpenMedDemo,
  onEmergencyAlert,
}) => {
  return (
    <section id="hero" className="pt-8 pb-16 md:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Main Hero Copy */}
          <div className="lg:col-span-7 space-y-6">
            {/* Domain metadata kicker without static pill styling */}
            <div className="flex items-center gap-2 text-sm font-bold text-teal-800">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
              <span>تله‌مدیسین و پایش دارویی اختصاصی سالمندان</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.25]">
              مشاوره پزشک در خانه، <br />
              <span className="text-teal-800">یادآور مهربان</span> برای قرص‌های روزانه
            </h1>

            <p className="text-lg sm:text-xl text-slate-700 leading-relaxed max-w-2xl font-normal">
              دیگر نگران صف طولانی مطب‌ها، تردد در شلوغی شهر یا فراموشی داروها نباشید.
              با خط درشت، دکمه‌های لمسی بزرگ و گفتگوی ویدیویی مستقیم با پزشک معالج،
              آرامش و سلامتی را به خانه بیاورید.
            </p>

            {/* Clear Primary CTAs with large tap targets >= 52px */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onOpenPatientPortal}
                className="inline-flex items-center justify-center gap-3 h-14 sm:h-16 px-8 rounded-2xl font-bold text-lg text-white bg-teal-700 hover:bg-teal-800 shadow-md hover:shadow-lg transition-all focus-visible:ring-4 focus-visible:ring-teal-700"
              >
                <Video className="w-6 h-6" />
                <span>ورود به اتاق مشاوره پزشک</span>
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onOpenMedDemo}
                className="inline-flex items-center justify-center gap-2.5 h-14 sm:h-16 px-6 rounded-2xl font-bold text-base sm:text-lg text-slate-800 bg-white hover:bg-slate-100 border-2 border-slate-300 transition-colors shadow-sm"
              >
                <Pill className="w-6 h-6 text-teal-700" />
                <span>شبیه‌ساز جعبه داروی من</span>
              </button>
            </div>

            {/* Senior accessibility trust factors */}
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-6 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>بدون نیاز به نام کاربری یا پسورد پیچیده</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>خط درشت و کنتراست بالای مورد تایید سالمندان</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>نظارت آرامش‌بخش اعضای خانواده</span>
              </div>
            </div>
          </div>

          {/* Senior Interface Simulation Device Frame */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl bg-white border-2 border-slate-300/80 p-6 sm:p-7 shadow-xl space-y-5">
              {/* Senior Profile Greeting Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xl border border-teal-200">
                    ح
                  </div>
                  <div>
                    <div className="text-lg font-bold text-slate-900">
                      سلام، {MOCK_PATIENT.fullName}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      شنبه ۲۳ مهر · ساعت ۱۰:۱۵ قبل از ظهر
                    </div>
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-xs text-slate-500">پایبندی این هفته</div>
                  <div className="text-base font-black text-emerald-700">
                    {toPersianDigits(MOCK_PATIENT.adherenceRate)}٪ عالی
                  </div>
                </div>
              </div>

              {/* Online Doctor Visit Card */}
              <div className="p-4 rounded-2xl bg-teal-50 border-2 border-teal-200 space-y-3">
                <div className="flex items-center justify-between text-xs text-teal-900 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4 text-teal-700" />
                    مشاوره آنلاین تصویری نوبت شما
                  </span>
                  <span className="text-teal-700 bg-teal-100 px-2 py-0.5 rounded-md font-semibold">
                    {MOCK_DOCTOR.nextAvailableSlot}
                  </span>
                </div>

                <div>
                  <div className="text-base font-bold text-slate-900">
                    {MOCK_DOCTOR.name}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {MOCK_DOCTOR.specialty}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenPatientPortal}
                  className="w-full h-12 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Video className="w-5 h-5" />
                  <span>ورود به جلسه گفتگوی تصویری</span>
                </button>
              </div>

              {/* Today's Medication Reminder Pill Strip */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>داروهای وعده امروز:</span>
                  <span className="text-teal-800">نوبت ظهر: ۱ قرص مانده</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                      <Pill className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">متفورمین ۵۰۰ میلی‌گرم</div>
                      <div className="text-xs text-emerald-700 font-medium">ساعت ۸:۱۵ صبح مصرف شد</div>
                    </div>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                    <Check className="w-4 h-4" />
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">لوزارتان ۲۵ (فشار خون)</div>
                      <div className="text-xs text-amber-800 font-medium">موعد مصرف: ساعت ۱۲:۰۰ ظهر</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenMedDemo}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                  >
                    الان خوردم
                  </button>
                </div>
              </div>

              {/* Instant Emergency Contact Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onEmergencyAlert}
                  className="w-full py-3 px-4 rounded-xl border-2 border-rose-300 bg-rose-50 text-rose-800 font-bold text-sm hover:bg-rose-100 transition-colors flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-rose-600" />
                  <span>کلید اضطراری: تماس فوری با فرزند ({MOCK_PATIENT.emergencyContact.name})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
