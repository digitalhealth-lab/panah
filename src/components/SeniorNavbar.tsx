import React, { useState, useRef, useEffect } from 'react';
import {
  Heart,
  UserCheck,
  Eye,
  PhoneCall,
  ChevronDown,
  Stethoscope,
  HeartPulse,
  Pill,
  Apple,
  Brain,
  User,
  LogOut,
  LayoutDashboard,
  Calendar,
  FileText,
  Users,
  Settings,
} from 'lucide-react';
import { getSession, clearSession, AUTH_EVENT, type UserSession } from '@/src/utils/auth';

const DOCTOR_SPECIALTIES = [
  {
    id: 'geriatrics',
    title: 'طب سالمندی',
    englishTitle: 'Geriatrics',
    subtitle: 'مشاوره تخصصی دوران سالمندی',
    icon: Stethoscope,
  },
  {
    id: 'cardiology',
    title: 'قلب و عروق',
    englishTitle: 'Cardiology',
    subtitle: 'پایش فشار خون و سلامت قلب',
    icon: HeartPulse,
  },
  {
    id: 'pharmacology',
    title: 'داروسازی بالینی',
    englishTitle: 'Clinical Pharmacy',
    subtitle: 'تنظیم تداخلات و رژیم دارویی',
    icon: Pill,
  },
  {
    id: 'nutrition',
    title: 'تغذیه و رژیم‌درمانی',
    englishTitle: 'Clinical Nutrition',
    subtitle: 'برنامه‌های غذایی متناسب با شرایط بالینی',
    icon: Apple,
  },
  {
    id: 'neurology',
    title: 'مغز و اعصاب و حافظه',
    englishTitle: 'Neurology & Memory',
    subtitle: 'ارزیابی عملکردهای شناختی',
    icon: Brain,
  },
];

interface NavbarProps {
  fontSizeLevel?: 'normal' | 'large' | 'xlarge';
  setFontSizeLevel?: (level: 'normal' | 'large' | 'xlarge') => void;
  highContrast?: boolean;
  setHighContrast?: (val: boolean) => void;
  onOpenLogin?: () => void;
  onSelectPortal?: (portal: 'patient' | 'doctor' | 'admin') => void;
}

export const SeniorNavbar: React.FC<NavbarProps> = ({
  fontSizeLevel = 'normal',
  setFontSizeLevel,
  highContrast = false,
  setHighContrast,
  onOpenLogin,
  onSelectPortal,
}) => {
  const [internalFontSize, setInternalFontSize] = useState<'normal' | 'large' | 'xlarge'>(fontSizeLevel);
  const [internalHighContrast, setInternalHighContrast] = useState(highContrast);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const menuTimerRef = useRef<NodeJS.Timeout | null>(null);
  const userDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateAuth = () => {
      setCurrentUser(getSession());
    };
    updateAuth();
    window.addEventListener(AUTH_EVENT, updateAuth);
    window.addEventListener('storage', updateAuth);
    return () => {
      window.removeEventListener(AUTH_EVENT, updateAuth);
      window.removeEventListener('storage', updateAuth);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    if (userDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userDropdownOpen]);

  const handleLogout = () => {
    setUserDropdownOpen(false);
    setCurrentUser(null);
    clearSession();
    window.location.href = `${import.meta.env.BASE_URL}`;
  };

  const getRoleInfo = (role: 'patient' | 'doctor' | 'admin') => {
    switch (role) {
      case 'doctor':
        return {
          label: 'پزشک',
          badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
          dest: `${import.meta.env.BASE_URL}doctor/dashboard`,
          links: [
            { label: 'پیشخوان پزشک', href: `${import.meta.env.BASE_URL}doctor/dashboard`, icon: LayoutDashboard },
            { label: 'لیست بیماران و مشاوره‌ها', href: `${import.meta.env.BASE_URL}doctor/patients`, icon: Users },
            { label: 'تقویم کاری و نوبت‌ها', href: `${import.meta.env.BASE_URL}doctor/appointments`, icon: Calendar },
            { label: 'ثبت نسخه الکترونیک', href: `${import.meta.env.BASE_URL}doctor/prescriptions`, icon: FileText },
          ],
        };
      case 'admin':
        return {
          label: 'مدیر',
          badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
          dest: `${import.meta.env.BASE_URL}admin/dashboard`,
          links: [
            { label: 'پیشخوان مدیریت', href: `${import.meta.env.BASE_URL}admin/dashboard`, icon: LayoutDashboard },
            { label: 'مدیریت کاربران و پزشکان', href: `${import.meta.env.BASE_URL}admin/doctors`, icon: Users },
            { label: 'گزارش‌ها و آمار سامانه', href: `${import.meta.env.BASE_URL}admin/analytics`, icon: FileText },
            { label: 'تنظیمات کلان سامانه', href: `${import.meta.env.BASE_URL}admin/settings`, icon: Settings },
          ],
        };
      case 'patient':
      default:
        return {
          label: 'بیمار',
          badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          dest: `${import.meta.env.BASE_URL}patient/dashboard`,
          links: [
            { label: 'پیشخوان سلامت من', href: `${import.meta.env.BASE_URL}patient/dashboard`, icon: LayoutDashboard },
            { label: 'نوبت‌های من', href: `${import.meta.env.BASE_URL}patient/appointments`, icon: Calendar },
            { label: 'جعبه دارو و یادآورها', href: `${import.meta.env.BASE_URL}patient/medications`, icon: Pill },
            { label: 'پرونده و نسخه‌ها', href: `${import.meta.env.BASE_URL}patient/records`, icon: FileText },
          ],
        };
    }
  };

  const roleInfo = currentUser ? getRoleInfo(currentUser.role) : null;

  const handleSetFont = (level: 'normal' | 'large' | 'xlarge') => {
    setInternalFontSize(level);
    if (setFontSizeLevel) setFontSizeLevel(level);

    const scaleMap = {
      normal: { percent: '100%', className: 'text-scale-normal', storageId: 'normal' },
      large: { percent: '112.5%', className: 'text-scale-lg', storageId: 'large' },
      xlarge: { percent: '125%', className: 'text-scale-xl', storageId: 'extra-large' },
    };
    const selected = scaleMap[level];
    if (typeof document !== 'undefined') {
      document.documentElement.style.fontSize = selected.percent;
      document.documentElement.classList.remove('text-scale-normal', 'text-scale-lg', 'text-scale-xl');
      document.documentElement.classList.add(selected.className);
      document.documentElement.setAttribute('data-font-scale', selected.storageId);
    }
    try {
      localStorage.setItem('user_font_scale', selected.storageId);
    } catch {}
  };

  const handleToggleContrast = () => {
    const nextVal = !internalHighContrast;
    setInternalHighContrast(nextVal);
    if (setHighContrast) setHighContrast(nextVal);
  };

  const handleMouseEnter = () => {
    if (menuTimerRef.current) clearTimeout(menuTimerRef.current);
    setMegaMenuOpen(true);
  };

  const handleMouseLeave = () => {
    menuTimerRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 200);
  };

  useEffect(() => {
    return () => {
      if (menuTimerRef.current) clearTimeout(menuTimerRef.current);
    };
  }, []);

  return (
    <div
      className="font-rokh"
      style={{ fontFamily: "'IRANSansXFaNum', 'IRANSansX', 'Vazirmatn', sans-serif" }}
    >
      {/* Accessible Top Banner */}
      <div
        className={`border-b py-2 text-xs sm:text-sm transition-colors ${
          highContrast
            ? 'bg-black text-white border-black'
            : 'bg-teal-900 text-teal-100 border-teal-800'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-medium">
              سامانه پزشکی از راه دور برای مشاوره و تبعیت دارویی سالمندان
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            {/* Font size adjustment */}
            <div className="flex items-center gap-1 bg-black/20 rounded-lg p-0.5">
              <span className="px-1.5 opacity-80 text-xs">قلم:</span>
              <button
                type="button"
                onClick={() => handleSetFont('normal')}
                className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${
                  internalFontSize === 'normal'
                    ? 'bg-teal-700 text-white font-bold'
                    : 'text-teal-200 hover:text-white'
                }`}
              >
                عادی
              </button>
              <button
                type="button"
                onClick={() => handleSetFont('large')}
                className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${
                  internalFontSize === 'large'
                    ? 'bg-teal-700 text-white font-bold'
                    : 'text-teal-200 hover:text-white'
                }`}
              >
                بزرگ
              </button>
              <button
                type="button"
                onClick={() => handleSetFont('xlarge')}
                className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${
                  internalFontSize === 'xlarge'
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
              onClick={handleToggleContrast}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-800/80 hover:bg-teal-700 text-teal-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{internalHighContrast ? 'کنتراست عادی' : 'کنتراست بالا'}</span>
            </button>

            {/* Emergency Hotline Direct Button */}
            <a
              href="tel:115"
              className="bg-rose-50 text-rose-700 border border-rose-200 font-semibold px-3 py-1 rounded-full text-xs flex items-center gap-1.5 hover:bg-rose-100 transition-colors shadow-2xs"
            >
              <PhoneCall className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center gap-3 group">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt="پناه - سامانه پزشکی از راه دور سالمندان"
              className="h-11 sm:h-12 w-auto object-contain transition-transform group-hover:scale-105"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith('/logo.png')) {
                  e.currentTarget.src = '/logo.png';
                }
              }}
            />
            <div className="hidden sm:block border-r border-slate-200 pr-3">
              <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>پناه</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                  سالمند و پزشک
                </span>
              </div>
              <p className="text-xs text-slate-500">
                مشاوره و تبعیت دارویی سالمندان
              </p>
            </div>
          </a>

          {/* Clean Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-700">
            <a href="/" className="hover:text-teal-700 transition-colors">
              صفحه اصلی
            </a>

            {/* Doctor Mega Menu Trigger */}
            <div
              className="relative"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setMegaMenuOpen((prev) => !prev)}
                className={`flex items-center gap-1.5 py-1.5 px-2.5 rounded-xl transition-all font-bold cursor-pointer ${
                  megaMenuOpen
                    ? 'text-emerald-900 bg-emerald-50'
                    : 'text-slate-700 hover:text-emerald-700'
                }`}
              >
                <span>لیست پزشکان و متخصصان</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                    megaMenuOpen ? 'rotate-180 text-emerald-700' : ''
                  }`}
                />
              </button>

              {/* Mega Menu Dropdown */}
              {megaMenuOpen && (
                <div
                  className="absolute top-full -right-4 w-[600px] max-w-[92vw] z-50"
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                >
                  <div className="bg-white/95 backdrop-blur-md border border-slate-100 shadow-2xl rounded-2xl p-6 mt-3 text-right animate-in fade-in slide-in-from-top-2 duration-200 before:absolute before:-top-3 before:inset-x-0 before:h-3">
                    <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
                        <h4 className="text-slate-800 font-bold text-sm sm:text-base">
                          شاخه‌های تخصصی و بالینی طب سالمندی
                        </h4>
                      </div>
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full text-xs font-semibold">
                        مشاوره آنلاین و پایش سلامت
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {DOCTOR_SPECIALTIES.map((spec) => {
                        const IconComponent = spec.icon;
                        return (
                          <a
                            key={spec.id}
                            href={`${import.meta.env.BASE_URL}doctors?category=${spec.id}`}
                            onClick={() => setMegaMenuOpen(false)}
                            className="flex items-start gap-3 p-2.5 rounded-xl transition-all duration-150 hover:bg-slate-50/80 cursor-pointer group"
                          >
                            <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl flex items-center justify-center w-10 h-10 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                              <IconComponent className="w-5 h-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-900 font-bold text-sm group-hover:text-emerald-700 transition-colors">
                                  {spec.title}
                                </span>
                                <span className="text-slate-400 text-[10px] font-sans tracking-wide dir-ltr">
                                  {spec.englishTitle}
                                </span>
                              </div>
                              <p className="text-slate-500 text-xs mt-0.5 leading-normal line-clamp-1">
                                {spec.subtitle}
                              </p>
                            </div>
                          </a>
                        );
                      })}
                    </div>

                    <div className="border-t border-slate-100/80 mt-4 pt-3.5 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        پایش پرونده و مشاوره آنلاین با پزشکان مجرب
                      </span>
                      <a
                        href="/doctors"
                        onClick={() => setMegaMenuOpen(false)}
                        className="text-emerald-600 hover:text-emerald-700 font-bold text-sm inline-flex items-center gap-1.5 transition-colors"
                      >
                        <span>مشاهده تمام پزشکان و متخصصان ←</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <a href="#teleconsultation" className="hover:text-teal-700 transition-colors">
              مشاوره آنلاین دارویی
            </a>
            <a href="#education" className="hover:text-teal-700 transition-colors">
              آموزشهای کاربردی
            </a>
            <a href="#support" className="hover:text-teal-700 transition-colors">
              پشتیبانی
            </a>
          </nav>

          {/* User Entry Actions */}
          <div className="flex items-center gap-3">
            {currentUser && roleInfo ? (
              <div className="relative" ref={userDropdownRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 h-12 px-3.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 shadow-sm hover:shadow transition-all text-slate-800 text-sm font-semibold cursor-pointer"
                  aria-expanded={userDropdownOpen}
                >
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-7 h-7 rounded-full object-cover border border-emerald-300/60"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-right">
                    <span className="font-bold text-slate-800 max-w-[130px] truncate text-xs sm:text-sm">
                      {currentUser.name}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${roleInfo.badgeClass}`}>
                      {roleInfo.label}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      userDropdownOpen ? 'rotate-180 text-emerald-700' : ''
                    }`}
                  />
                </button>

                {/* Profile Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100 mb-1.5 flex items-center gap-2.5">
                      {currentUser.avatar ? (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm font-bold shrink-0">
                          <User className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {currentUser.name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono dir-ltr text-right">
                          {currentUser.phone}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      {roleInfo.links.map((item, idx) => {
                        const IconComponent = item.icon;
                        return (
                          <a
                            key={idx}
                            href={item.href}
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-800 hover:bg-emerald-50/70 transition-colors"
                          >
                            <IconComponent className="w-4 h-4 text-emerald-700 shrink-0" />
                            <span>{item.label}</span>
                          </a>
                        );
                      })}
                    </div>

                    <div className="border-t border-slate-100 my-1.5"></div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors text-right cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>خروج از حساب کاربری</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Quick Portal Switcher */}
                <div className="hidden sm:flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectPortal) onSelectPortal('patient');
                      else window.location.href = `${import.meta.env.BASE_URL}patient/dashboard`;
                    }}
                    className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-700 hover:text-teal-900 hover:bg-white transition-colors cursor-pointer"
                  >
                    پنل سالمند
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectPortal) onSelectPortal('doctor');
                      else window.location.href = `${import.meta.env.BASE_URL}doctor/dashboard`;
                    }}
                    className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-700 hover:text-sky-900 hover:bg-white transition-colors cursor-pointer"
                  >
                    پنل پزشک
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectPortal) onSelectPortal('admin');
                      else window.location.href = `${import.meta.env.BASE_URL}admin/dashboard`;
                    }}
                    className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-700 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
                  >
                    پنل مدیریت
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (onOpenLogin) onOpenLogin();
                    else window.location.href = `${import.meta.env.BASE_URL}login`;
                  }}
                  className="inline-flex items-center justify-center gap-2 h-12 px-5 sm:px-6 rounded-xl font-bold text-sm sm:text-base text-white bg-teal-700 hover:bg-teal-800 active:scale-[0.98] transition-all shadow-sm focus-visible:ring-4 focus-visible:ring-teal-700 cursor-pointer"
                >
                  <UserCheck className="w-5 h-5" />
                  <span>ورود / ثبت‌نام</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>
    </div>
  );
};
