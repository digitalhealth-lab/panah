import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  PhoneCall,
  ArrowLeft,
  Menu,
  X,
  Stethoscope,
  HeartPulse,
  Pill,
  Apple,
  Brain,
  ChevronDown,
  User,
  LogOut,
  LayoutDashboard,
  Calendar,
  FileText,
  Users,
  Settings,
} from 'lucide-react';
import { getSession, clearSession, AUTH_EVENT } from '@/src/utils/auth';

const DOCTOR_SPECIALTIES = [
  {
    id: 'geriatrics',
    title: 'طب سالمندی',
    englishTitle: 'Geriatrics',
    subtitle: 'مشاوره تخصصی دوران سالمندی',
    icon: Stethoscope,
    query: 'طب سالمندی',
  },
  {
    id: 'cardiology',
    title: 'قلب و عروق',
    englishTitle: 'Cardiology',
    subtitle: 'پایش فشار خون و سلامت قلب',
    icon: HeartPulse,
    query: 'قلب و عروق',
  },
  {
    id: 'pharmacology',
    title: 'داروسازی بالینی',
    englishTitle: 'Clinical Pharmacy',
    subtitle: 'تنظیم تداخلات و رژیم دارویی',
    icon: Pill,
    query: 'داروسازی بالینی',
  },
  {
    id: 'nutrition',
    title: 'تغذیه و رژیم‌درمانی',
    englishTitle: 'Clinical Nutrition',
    subtitle: 'برنامه‌های غذایی متناسب با شرایط بالینی',
    icon: Apple,
    query: 'تغذیه',
  },
  {
    id: 'neurology',
    title: 'مغز و اعصاب و حافظه',
    englishTitle: 'Neurology & Memory',
    subtitle: 'ارزیابی عملکردهای شناختی',
    icon: Brain,
    query: 'مغز و اعصاب',
  },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileSpecialtiesOpen, setMobileSpecialtiesOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const menuTimerRef = useRef(null);
  const userDropdownRef = useRef(null);
  const navigate = useNavigate();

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
    const handleClickOutside = (event) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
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
    setMobileMenuOpen(false);
    setCurrentUser(null);
    clearSession();
    navigate('/', { replace: true });
  };

  const getRoleInfo = (role) => {
    switch (role) {
      case 'doctor':
        return {
          label: 'پزشک',
          badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
          dest: '/doctor/dashboard',
          links: [
            { label: 'پیشخوان پزشک', href: '/doctor/dashboard', icon: LayoutDashboard },
            { label: 'لیست بیماران و ویزیت‌ها', href: '/doctor/patients', icon: Users },
            { label: 'تقویم کاری و نوبت‌ها', href: '/doctor/appointments', icon: Calendar },
            { label: 'ثبت نسخه الکترونیک', href: '/doctor/prescriptions', icon: FileText },
          ],
        };
      case 'admin':
        return {
          label: 'مدیر',
          badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
          dest: '/admin/dashboard',
          links: [
            { label: 'پیشخوان مدیریت', href: '/admin/dashboard', icon: LayoutDashboard },
            { label: 'مدیریت کاربران و پزشکان', href: '/admin/doctors', icon: Users },
            { label: 'گزارش‌ها و آمار سامانه', href: '/admin/analytics', icon: FileText },
            { label: 'تنظیمات کلان سامانه', href: '/admin/settings', icon: Settings },
          ],
        };
      case 'patient':
      default:
        return {
          label: 'بیمار',
          badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          dest: '/patient/dashboard',
          links: [
            { label: 'پیشخوان سلامت من', href: '/patient/dashboard', icon: LayoutDashboard },
            { label: 'نوبت‌های من', href: '/patient/appointments', icon: Calendar },
            { label: 'جعبه دارو و یادآورها', href: '/patient/medications', icon: Pill },
            { label: 'پرونده و نسخه‌ها', href: '/patient/records', icon: FileText },
          ],
        };
    }
  };

  const roleInfo = currentUser ? getRoleInfo(currentUser.role) : null;

  const handleMouseEnter = () => {
    if (menuTimerRef.current) clearTimeout(menuTimerRef.current);
    setMegaMenuOpen(true);
  };

  const handleMouseLeave = () => {
    menuTimerRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 200);
  };

  const handleSelectSpecialty = (specialty) => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
    navigate(`/doctors?category=${encodeURIComponent(specialty.id)}`);
  };

  useEffect(() => {
    return () => {
      if (menuTimerRef.current) clearTimeout(menuTimerRef.current);
    };
  }, []);

  return (
    <div
      className="w-full font-rokh relative z-50"
      style={{ fontFamily: "'IRANSansXFaNum', 'IRANSansX', 'Vazirmatn', sans-serif" }}
    >
      {/* 1. TOP RESEARCH & EMERGENCY BAR */}
      <div className="border-b border-slate-200/70 bg-[#f8f9f8] py-2 text-xs sm:text-sm text-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600 animate-pulse"></span>
            <span className="font-semibold text-slate-800">
              سامانه پزشکی از راه دور برای مشاوره و تبعیت دارویی سالمندان
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="tel:115"
              className="bg-rose-50 text-rose-700 border border-rose-200 font-semibold px-3 py-1 rounded-full text-xs flex items-center gap-1.5 hover:bg-rose-100 transition-colors shadow-2xs"
            >
              <PhoneCall className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
              <span>اورژانس ۱۱۵</span>
            </a>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="hidden sm:inline text-slate-700 font-medium">
              مرکز پشتیبانی: ۰۲۱-۸۸۹۹۰۰۰۰
            </span>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#fcfcfb]/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Identity */}
          <Link to="/" className="flex items-center gap-3 group">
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
              <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                پناه
              </div>
              <p className="text-xs text-slate-600 font-medium">
                مشاوره و تبعیت دارویی سالمندان
              </p>
            </div>
          </Link>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-800">
            <Link to="/" className="hover:text-teal-800 transition-colors">
              صفحه اصلی
            </Link>

            {/* Interactive Doctor Mega Menu Trigger */}
            <div
              className="relative"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setMegaMenuOpen((prev) => !prev)}
                className={`flex items-center gap-1.5 py-2 px-3 rounded-xl transition-all font-bold cursor-pointer ${
                  megaMenuOpen
                    ? 'text-emerald-900 bg-emerald-50 shadow-2xs'
                    : 'text-slate-800 hover:text-emerald-700 hover:bg-slate-100/70'
                }`}
                aria-expanded={megaMenuOpen}
              >
                <span>لیست پزشکان و متخصصان</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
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
                    {/* Header Strip */}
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

                    {/* Menu Grid Content */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {DOCTOR_SPECIALTIES.map((spec) => {
                        const IconComponent = spec.icon;
                        return (
                          <div
                            key={spec.id}
                            onClick={() => handleSelectSpecialty(spec)}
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
                          </div>
                        );
                      })}
                    </div>

                    {/* Modern Footer & Divider */}
                    <div className="border-t border-slate-100/80 mt-4 pt-3.5 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        پایش پرونده و ویزیت آنلاین با پزشکان مجرب
                      </span>
                      <Link
                        to="/doctors"
                        onClick={() => setMegaMenuOpen(false)}
                        className="text-emerald-600 hover:text-emerald-700 font-bold text-sm inline-flex items-center gap-1.5 transition-colors"
                      >
                        <span>مشاهده تمام پزشکان و متخصصان ←</span>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <a href="/#teleconsultation" className="hover:text-teal-800 transition-colors">
              مشاوره آنلاین دارویی
            </a>
            <a href="/#education" className="hover:text-teal-800 transition-colors">
              آموزشهای کاربردی
            </a>
            <a href="#support" className="hover:text-teal-800 transition-colors">
              پشتیبانی
            </a>
          </nav>

          {/* Actions: Login / User Dropdown & Mobile Menu Toggle */}
          <div className="flex items-center gap-3">
            {currentUser && roleInfo ? (
              <div className="relative" ref={userDropdownRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 h-11 px-3 sm:px-3.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 shadow-sm hover:shadow transition-all text-slate-800 text-sm font-semibold cursor-pointer"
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
                    <span className="font-bold text-slate-800 max-w-[120px] truncate text-xs sm:text-sm">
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
                    {/* User Brief Card */}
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

                    {/* Navigation Links */}
                    <div className="space-y-0.5">
                      {roleInfo.links.map((item, idx) => {
                        const IconComponent = item.icon;
                        return (
                          <Link
                            key={idx}
                            to={item.href}
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-800 hover:bg-emerald-50/70 transition-colors"
                          >
                            <IconComponent className="w-4 h-4 text-emerald-700 shrink-0" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>

                    <div className="border-t border-slate-100 my-1.5"></div>

                    {/* Logout Button */}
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
              <Link
                to="/login"
                className="group flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 shadow-lg shadow-emerald-900/20 hover:brightness-110 active:scale-[0.98] ring-2 ring-transparent hover:ring-emerald-500/30 transition-all duration-300 text-white text-sm font-semibold cursor-pointer"
              >
                <span>ورود به سامانه</span>
                <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="منوی موبایل"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu with Accordion for Specialties */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 animate-in fade-in duration-150 max-h-[80vh] overflow-y-auto">
            {currentUser && roleInfo ? (
              <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-50/80 to-teal-50/80 border border-emerald-100 mb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {currentUser.avatar ? (
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-9 h-9 rounded-full object-cover border border-emerald-300"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                    <div>
                      <div className="text-xs font-bold text-slate-900">{currentUser.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{currentUser.phone}</div>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${roleInfo.badgeClass}`}>
                    {roleInfo.label}
                  </span>
                </div>
                <div className="mt-2.5 pt-2.5 border-t border-emerald-100/60 flex items-center justify-between gap-2">
                  <Link
                    to={roleInfo.dest}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
                  >
                    <span>ورود به پیشخوان</span>
                    <ArrowLeft className="w-3 h-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>خروج از حساب</span>
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 h-11 w-full rounded-xl bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white text-xs font-bold shadow-md shadow-emerald-900/15 mb-3"
              >
                <span>ورود به سامانه</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            )}

            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              صفحه اصلی
            </Link>

            {/* Mobile Doctors Accordion */}
            <div className="border border-slate-200/90 rounded-2xl overflow-hidden bg-slate-50/50">
              <button
                type="button"
                onClick={() => setMobileSpecialtiesOpen(!mobileSpecialtiesOpen)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-teal-700" />
                  <span>لیست پزشکان و متخصصان</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                    mobileSpecialtiesOpen ? 'rotate-180 text-teal-700' : ''
                  }`}
                />
              </button>

              {mobileSpecialtiesOpen && (
                <div className="p-2 pt-0 bg-white border-t border-slate-100 space-y-1">
                  {DOCTOR_SPECIALTIES.map((spec) => {
                    const IconComponent = spec.icon;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => handleSelectSpecialty(spec)}
                        className="w-full text-right p-2 rounded-xl hover:bg-teal-50 transition-colors flex items-center gap-2.5 group"
                      >
                        <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 group-hover:bg-teal-700 group-hover:text-white transition-colors">
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-800 group-hover:text-teal-900">
                            {spec.title}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {spec.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  <Link
                    to="/doctors"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center py-2 text-xs font-black text-teal-800 bg-teal-50/80 rounded-xl mt-2"
                  >
                    مشاهده تمام پزشکان و متخصصان ←
                  </Link>
                </div>
              )}
            </div>

            <a
              href="/#teleconsultation"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              مشاوره آنلاین دارویی
            </a>
            <a
              href="/#education"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              آموزشهای کاربردی
            </a>
            <a
              href="#support"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              پشتیبانی
            </a>
          </div>
        )}
      </header>
    </div>
  );
}
