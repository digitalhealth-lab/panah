import React from 'react';
import {
  Heart,
  Stethoscope,
  Shield,
  Check,
  ChevronLeft,
  Video,
  FileText,
  Users,
  Smartphone,
  BarChart3,
  BellRing,
} from 'lucide-react';

interface PortalsOverviewProps {
  onSelectPortal: (portal: 'patient' | 'doctor' | 'admin') => void;
}

export const PortalsOverview: React.FC<PortalsOverviewProps> = ({ onSelectPortal }) => {
  return (
    <section id="portals" className="py-16 md:py-24 bg-slate-50/80 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-teal-800">
            <span className="w-2 h-2 rounded-full bg-teal-600"></span>
            <span>معماری یکپارچه سامانه سلامت پناه</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            سه درگاه تخصصی متناسب با نیاز هر کاربر
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            از رابط کاربری درشت‌خط و دسترس‌پذیر برای سالمند گرامی تا
            داشبورد بالینی پیشرفته برای پزشک معالج و ابزارهای راهبری کل برای مدیر سامانه.
          </p>
        </div>

        {/* The 3 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 1. PATIENT PORTAL */}
          <div className="rounded-3xl bg-white border-2 border-teal-200/90 p-7 sm:p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-2.5 bg-teal-700"></div>

            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
                  <Heart className="w-8 h-8" />
                </div>
                <span className="text-xs font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-lg border border-teal-200">
                  درگاه سالمند و بیمار
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">پنل اختصاصی سالمند</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  طراحی شده بدون پیچیدگی و با خطوط درشت. بیمار فقط با ۲ کلیک می‌تواند با پزشک
                  خود گفتگو کند یا مصرف داروی خود را اعلام نماید.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                  <span>مشاوره تصویری آسان بدون نیاز به نصب نرم‌افزار</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                  <span>جعبه داروی امروز با عکس قرص و آلارم صوتی فارسی</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                  <span>کلید اضطراری تماس مستقیم با فرزندان و اورژانس</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                  <span>ثبت آسان فشار خون و قند با اعداد درشت</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onSelectPortal('patient')}
                className="w-full h-13 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-colors focus-visible:ring-4 focus-visible:ring-teal-700"
              >
                <span>ورود به پیش‌نمایش پنل سالمند</span>
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 2. DOCTOR PORTAL */}
          <div className="rounded-3xl bg-white border-2 border-slate-200 p-7 sm:p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-2.5 bg-sky-700"></div>

            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center">
                  <Stethoscope className="w-8 h-8" />
                </div>
                <span className="text-xs font-bold text-sky-800 bg-sky-50 px-3 py-1 rounded-lg border border-sky-200">
                  درگاه پزشک معالج
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">پنل بالینی پزشک</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  میز کار تخصصی برای پایش وضعیت بیمار، بررسی نمودار مصرف مرتب دارو (Adherence)،
                  ثبت نسخه الکترونیک و مشاوره تصویری امن.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <span>مشاهده درصد پایبندی بیمار به داروها در ۳۰ روز</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <span>تنظیم دوز دارو، دستور مصرف و تداخل‌های دارویی</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <span>اتاق مشاوره تصویری و ثبت خلاصه پرونده بالینی</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <span>ارسال هشدار مستقیم به فرزند در مواقع پرخطر</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onSelectPortal('doctor')}
                className="w-full h-13 py-3 rounded-xl bg-sky-800 hover:bg-sky-900 text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-colors focus-visible:ring-4 focus-visible:ring-sky-700"
              >
                <span>ورود به پیش‌نمایش پنل پزشک</span>
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 3. ADMIN PORTAL */}
          <div className="rounded-3xl bg-white border-2 border-slate-200 p-7 sm:p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-2.5 bg-slate-800"></div>

            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center">
                  <Shield className="w-8 h-8" />
                </div>
                <span className="text-xs font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-lg border border-slate-300">
                  درگاه مدیر سامانه
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">پنل مدیریت و راهبری</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  داشبورد جامع نظارتی برای مدیران کل سامانه جهت پایش کیفیت خدمات،
                  مدیریت دسترسی‌ها، بررسی لاگ‌های ارتباطی و تحلیل شاخص‌های پلتفرم.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-slate-800 shrink-0 mt-0.5" />
                  <span>پایش مداوم گزارش‌های سلامت و پایبندی دارویی سالمندان</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-slate-800 shrink-0 mt-0.5" />
                  <span>مدیریت مدارک نظام پزشکی و فعال‌سازی دسترسی پزشکان</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-slate-800 shrink-0 mt-0.5" />
                  <span>نظارت بر اتاق‌های مشاوره تصویری و پایداری شبکه</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-slate-800 shrink-0 mt-0.5" />
                  <span>رسیدگی به تیکت‌های پشتیبانی و تنظیمات کلان سامانه</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onSelectPortal('admin')}
                className="w-full h-13 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-colors focus-visible:ring-4 focus-visible:ring-slate-700"
              >
                <span>ورود به پیش‌نمایش پنل مدیر</span>
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
