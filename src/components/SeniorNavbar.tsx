import React from 'react';
import { Heart, UserCheck, Eye, PhoneCall } from 'lucide-react';

interface NavbarProps {
  fontSizeLevel: 'normal' | 'large' | 'xlarge';
  setFontSizeLevel: (level: 'normal' | 'large' | 'xlarge') => void;
  highContrast: boolean;
  setHighContrast: (val: boolean) => void;
  onOpenLogin: () => void;
  onSelectPortal: (portal: 'patient' | 'doctor' | 'admin') => void;
}

export const SeniorNavbar: React.FC<NavbarProps> = ({
  fontSizeLevel,
  setFontSizeLevel,
  highContrast,
  setHighContrast,
  onOpenLogin,
  onSelectPortal,
}) => {
  return (
    <div
      className="font-rokh"
      style={{ fontFamily: "'rokh', 'Rokh', 'Rokh Pro', 'Vazirmatn', sans-serif" }}
    >
      {/* Accessible Top Banner */}
      <div
        className={`px-4 py-2 border-b text-xs sm:text-sm transition-colors ${
          highContrast
            ? 'bg-black text-white border-black'
            : 'bg-teal-900 text-teal-100 border-teal-800'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-medium">
              سامانه ویژه سالمندان پناه · پشتیبانی ۲۴ ساعته خانواده
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            {/* Font size adjustment */}
            <div className="flex items-center gap-1 bg-black/20 rounded-lg p-0.5">
              <span className="px-1.5 opacity-80 text-xs">قلم:</span>
              <button
                type="button"
                onClick={() => setFontSizeLevel('normal')}
                className={`px-2 py-0.5 rounded text-xs transition-colors ${
                  fontSizeLevel === 'normal'
                    ? 'bg-teal-700 text-white font-bold'
                    : 'text-teal-200 hover:text-white'
                }`}
              >
                عادی
              </button>
              <button
                type="button"
                onClick={() => setFontSizeLevel('large')}
                className={`px-2 py-0.5 rounded text-xs transition-colors ${
                  fontSizeLevel === 'large'
                    ? 'bg-teal-700 text-white font-bold'
                    : 'text-teal-200 hover:text-white'
                }`}
              >
                بزرگ
              </button>
              <button
                type="button"
                onClick={() => setFontSizeLevel('xlarge')}
                className={`px-2 py-0.5 rounded text-xs transition-colors ${
                  fontSizeLevel === 'xlarge'
                    ? 'bg-teal-700 text-white font-bold'
                    : 'text-teal-200 hover:text-white'
                }`}
              >
                خیلی بزرگ
              </button>
            </div>

            {/* Contrast Toggle */}
            <button
              type="button"
              onClick={() => setHighContrast(!highContrast)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-800/80 hover:bg-teal-700 text-teal-100 text-xs font-semibold transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{highContrast ? 'کنتراست عادی' : 'کنتراست بالا'}</span>
            </button>

            {/* Emergency Hotline Direct Button */}
            <a
              href="tel:115"
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>اورژانس ۱۱۵</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
          highContrast
            ? 'bg-white border-black'
            : 'bg-[#fbfbf9]/95 border-slate-200/90'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center shadow-sm">
              <Heart className="w-7 h-7 text-white fill-white/20" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>پناه</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                  سالمند و پزشک
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                تله‌مدیسین و پایش پایبندی دارویی با خط درشت
              </p>
            </div>
          </div>

          {/* Clean Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-slate-700">
            <a href="#hero" className="hover:text-teal-700 transition-colors">
              صفحه اصلی
            </a>
            <a href="#portals" className="hover:text-teal-700 transition-colors">
              درگاه‌های سه‌گانه
            </a>
            <a href="#med-demo" className="hover:text-teal-700 transition-colors">
              جعبه داروی امروز
            </a>
            <a href="#features" className="hover:text-teal-700 transition-colors">
              طراحی سالمندمحور
            </a>
            <a href="#faq" className="hover:text-teal-700 transition-colors">
              سوالات متداول
            </a>
          </nav>

          {/* User Entry Actions */}
          <div className="flex items-center gap-3">
            {/* Quick Portal Switcher */}
            <div className="hidden sm:flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => onSelectPortal('patient')}
                className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-700 hover:text-teal-900 hover:bg-white transition-colors"
              >
                پنل سالمند
              </button>
              <button
                type="button"
                onClick={() => onSelectPortal('doctor')}
                className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-700 hover:text-sky-900 hover:bg-white transition-colors"
              >
                پنل پزشک
              </button>
              <button
                type="button"
                onClick={() => onSelectPortal('admin')}
                className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-700 hover:text-slate-900 hover:bg-white transition-colors"
              >
                پنل مدیریت
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center justify-center gap-2 h-12 px-5 sm:px-6 rounded-xl font-bold text-sm sm:text-base text-white bg-teal-700 hover:bg-teal-800 active:scale-[0.98] transition-all shadow-sm focus-visible:ring-4 focus-visible:ring-teal-700"
            >
              <UserCheck className="w-5 h-5" />
              <span>ورود / ثبت‌نام</span>
            </button>
          </div>
        </div>
      </header>
    </div>
  );
};
