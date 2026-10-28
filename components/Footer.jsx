import React from "react";
import {
  HeartPulse,
  ShieldCheck,
  PhoneCall,
  MapPin,
  Activity,
  CheckCircle2,
  ChevronLeft,
} from "lucide-react";

export default function Footer() {
  const quickLinks = [
    { label: "صفحه اصلی", href: "/" },
    { label: "لیست پزشکان و متخصصان", href: "#doctors" },
    { label: "مشاوره آنلاین دارویی", href: "#teleconsultation" },
    { label: "آموزشهای کاربردی", href: "#education" },
    { label: "پشتیبانی", href: "#support" },
  ];

  const specialties = [
    { label: "طب سالمندی و توانبخشی", href: "#doctors" },
    { label: "قلب و عروق سالمندان", href: "#doctors" },
    { label: "مغز، اعصاب و سلامت حافظه", href: "#doctors" },
    { label: "پایش دیابت، غدد و متابولیسم", href: "#doctors" },
  ];

  return (
    <footer
      id="support"
      className="bg-slate-900 text-slate-400 pt-16 pb-6 border-t border-slate-800 font-rokh"
      dir="rtl"
      style={{
        fontFamily: "'IRANSansXFaNum', 'IRANSansX', 'Vazirmatn', sans-serif",
      }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* 4-Column Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand & Trust */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-white p-1.5 rounded-xl shadow-xs shrink-0">
                <img
                  src={`${import.meta.env.BASE_URL}logo.png`}
                  alt="لوگوی سامانه پناه"
                  className="h-8 w-auto object-contain"
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith('/logo.png')) {
                      e.currentTarget.src = '/logo.png';
                    }
                  }}
                />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                پناه
              </span>
            </div>

            <p className="text-xs sm:text-sm font-semibold text-teal-400 leading-snug">
              سامانه پزشکی از راه دور برای مشاوره و تبعیت دارویی سالمندان
            </p>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              سامانه پناه با هدف ارتقای سلامت سالمندان، بستری امن برای ویزیت
              تصویری و متنی با متخصصان، دسترسی به نسخه‌ها، و یادآوری منظم مصرف
              دارو فراهم می‌آورد.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-emerald-500"></span>
              <span>دسترسی سریع</span>
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300 hover:text-emerald-400 transition-colors font-medium">
                    <ChevronLeft className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:-translate-x-0.5 transition-all" />
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Specialties */}
          <div>
            <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-teal-500"></span>
              <span>خدمات تخصصی</span>
            </h3>
            <ul className="space-y-3">
              {specialties.map((specialty) => (
                <li key={specialty.label}>
                  <a
                    href={specialty.href}
                    className="group inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300 hover:text-emerald-400 transition-colors font-medium">
                    <ChevronLeft className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:-translate-x-0.5 transition-all" />
                    <span>{specialty.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Support & Contact */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-rose-500"></span>
              <span>پشتیبانی و ارتباط سریع</span>
            </h3>

            <div className="space-y-1">
              <span className="text-xs text-slate-400 block font-medium">
                مرکز تماس و پشتیبانی:
              </span>
              <a
                href="tel:02188990000"
                className="text-2xl font-bold text-white dir-ltr text-right block hover:text-emerald-400 transition-colors tracking-wide">
                ۰۲۱-۸۸۹۹۰۰۰۰
              </a>
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 pt-1">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>تهران، مرکز پشتیبانی پناه</span>
            </div>

            {/* Emergency CTA */}
            <a
              href="tel:115"
              className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl h-11 px-4 flex items-center justify-center gap-2 mt-4 font-bold text-sm transition-all shadow-md shadow-rose-950/40 active:scale-[0.98]">
              <PhoneCall className="w-4 h-4 animate-pulse" />
              <span>تماس اضطراری (۱۱۵)</span>
            </a>
          </div>
        </div>

        {/* Trust Badges Section */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-12 mb-8">
          {/* Badge 1: e-Namad */}
          <div className="w-30 h-20 bg-slate-800 rounded-2xl flex flex-col items-center justify-center border border-slate-700 text-[10px] text-center p-2 text-slate-300 hover:border-slate-500 transition-colors shadow-inner">
            <ShieldCheck className="w-6 h-6 text-teal-400 mb-1" />
            <span className="font-bold leading-tight">اینماد</span>
            <span className="text-[9px] text-slate-400">e-Namad</span>
          </div>

          {/* Badge 2: FDA */}
          <div className="w-30 h-20 bg-slate-800 rounded-2xl flex flex-col items-center justify-center border border-slate-700 text-[10px] text-center p-2 text-slate-300 hover:border-slate-500 transition-colors shadow-inner">
            <Activity className="w-6 h-6 text-emerald-400 mb-1" />
            <span className="font-bold leading-tight">سازمان غذا و دارو</span>
            <span className="text-[9px] text-slate-400">FDA</span>
          </div>

          {/* Badge 3: WCAG Certificate */}
          <div className="w-30 h-20 bg-slate-800 rounded-2xl flex flex-col items-center justify-center border border-slate-700 text-[10px] text-center p-2 text-slate-300 hover:border-slate-500 transition-colors shadow-inner">
            <CheckCircle2 className="w-6 h-6 text-cyan-400 mb-1" />
            <span className="font-bold leading-tight">گواهی WCAG</span>
            <span className="text-[9px] text-slate-400">WCAG AAA</span>
          </div>
        </div>

        {/* Sub-footer (Copyright & Legal) */}
        <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400 text-center md:text-right">
          <div>© ۱۴۰۵ تمامی حقوق برای سامانه پناه محفوظ است.</div>

          <div className="flex items-center gap-4">
            <a
              href="#rules"
              className="hover:text-emerald-400 transition-colors">
              قوانین و مقررات
            </a>
            <span className="text-slate-700">·</span>
            <a
              href="#privacy"
              className="hover:text-emerald-400 transition-colors">
              حریم خصوصی
            </a>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-emerald-400 text-[11px] font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>منطبق بر استاندارد دسترسی‌پذیری WCAG AAA</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
