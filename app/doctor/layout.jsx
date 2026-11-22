"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  MessageSquare,
  Wallet,
  ClipboardList,
  Star,
  Settings,
  LogOut,
  Bell,
  Plus,
  Stethoscope,
  Heart,
  Menu,
  X,
  Search,
  CheckCircle2,
  ChevronLeft,
  Activity,
  Pill,
  CalendarPlus,
  ChevronDown,
} from 'lucide-react';
import { logout, getSession } from '../../src/utils/auth';
import QuickAddAppointmentModal from '../../src/components/doctor/QuickAddAppointmentModal';

/**
 * Navigation Groups Configuration for Doctor SaaS Panel
 */
const NAVIGATION_GROUPS = [
  {
    title: 'مدیریت مطب',
    links: [
      {
        id: 'dashboard',
        label: 'داشبورد',
        href: '/doctor/dashboard',
        icon: LayoutDashboard,
      },
      {
        id: 'appointments',
        label: 'نوبت‌ها و تقویم',
        href: '/doctor/appointments',
        icon: Calendar,
        badge: '۴ امروز',
      },
      {
        id: 'patients',
        label: 'بیماران و پرونده‌ها',
        href: '/doctor/patients',
        icon: Users,
      },
      {
        id: 'prescriptions',
        label: 'نسخه‌نویسی الکترونیک',
        href: '/doctor/prescriptions',
        icon: Pill,
      },
      {
        id: 'consultations',
        label: 'پیام‌ها و مشاوره‌ها',
        href: '/doctor/consultations',
        icon: MessageSquare,
        badge: '۲ جدید',
      },
    ],
  },
  {
    title: 'مالی و خدمات',
    links: [
      {
        id: 'financials',
        label: 'کیف پول و تراکنش‌ها',
        href: '/doctor/financials',
        icon: Wallet,
      },
      {
        id: 'services',
        label: 'خدمات و تعرفه‌ها',
        href: '/doctor/services',
        icon: ClipboardList,
      },
    ],
  },
  {
    title: 'حساب کاربری',
    links: [
      {
        id: 'reviews',
        label: 'نظرات مراجعین',
        href: '/doctor/reviews',
        icon: Star,
      },
      {
        id: 'settings',
        label: 'تنظیمات پروفایل',
        href: '/doctor/settings',
        icon: Settings,
      },
      {
        id: 'logout',
        label: 'خروج از سامانه',
        href: '/',
        icon: LogOut,
        isDanger: true,
      },
    ],
  },
];

/**
 * Individual Sidebar Navigation Link
 */
const NavLinkItem = ({ item, active, onClick }) => {
  const Icon = item.icon;

  if (item.id === 'logout') {
    return (
      <button
        type="button"
        onClick={() => {
          onClick?.();
          logout('/');
        }}
        className="group flex items-center justify-between w-full h-11 px-3.5 rounded-xl transition-all duration-150 text-sm select-none cursor-pointer text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-medium"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Icon className="w-4.5 h-4.5 shrink-0 text-rose-500 group-hover:text-rose-600 transition-colors" />
          <span className="truncate">{item.label}</span>
        </div>
      </button>
    );
  }

  return (
    <Link
      to={item.href}
      onClick={onClick}
      className={`group flex items-center justify-between w-full h-11 px-3.5 rounded-xl transition-all duration-150 text-sm select-none cursor-pointer ${
        active
          ? 'bg-teal-50 text-teal-700 font-semibold border-r-4 border-teal-600 shadow-2xs'
          : item.isDanger
          ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-medium'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Icon
          className={`w-4.5 h-4.5 shrink-0 transition-colors ${
            active
              ? 'text-teal-700'
              : item.isDanger
              ? 'text-rose-500 group-hover:text-rose-600'
              : 'text-slate-400 group-hover:text-slate-600'
          }`}
        />
        <span className="truncate">{item.label}</span>
      </div>

      {item.badge && (
        <span
          className={`text-[11px] px-2 py-0.5 rounded-md font-semibold shrink-0 ${
            active
              ? 'bg-teal-200/80 text-teal-900'
              : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
          }`}
        >
          {item.badge}
        </span>
      )}
    </Link>
  );
};

/**
 * Doctor Sidebar Content
 */
const DoctorSidebarContent = ({ currentPath, onNavigate }) => {
  return (
    <div className="flex flex-col h-full justify-between p-4 font-rokh select-none">
      {/* 1. BRANDING & SPECIALIST BADGE */}
      <div>
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-2 py-2 rounded-2xl hover:bg-slate-50 transition-colors group cursor-pointer"
        >
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="پناه - پنل پزشک"
            className="h-11 w-auto object-contain shrink-0 group-hover:scale-105 transition-transform"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith('/logo.png')) {
                e.currentTarget.src = '/logo.png';
              }
            }}
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black text-slate-900 tracking-tight">پناه</span>
              <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100">
                پنل پزشک
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              سامانه مشاوره آنلاین و مطب ابری
            </p>
          </div>
        </Link>

        {/* 2. CATEGORIZED NAVIGATION GROUPS */}
        <div className="mt-5 space-y-5 overflow-y-auto max-h-[calc(100vh-210px)] pr-0.5">
          {NAVIGATION_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="text-[11px] text-slate-400 font-bold mb-1.5 px-3 uppercase tracking-wider">
                {group.title}
              </div>
              <nav className="space-y-1" aria-label={group.title}>
                {group.links.map((link) => {
                  const isActive =
                    currentPath === link.href ||
                    (link.href !== '/doctor/dashboard' &&
                      !link.isDanger &&
                      currentPath.startsWith(link.href));

                  return (
                    <NavLinkItem
                      key={link.id}
                      item={link}
                      active={isActive}
                      onClick={onNavigate}
                    />
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      {/* 3. DOCTOR PROFILE CARD AT FOOTER */}
      <div className="pt-3 border-t border-slate-100">
        <div className="p-2.5 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/panah/doctors/woman1.png"
              alt="دکتر مریم رضایی"
              className="w-9 h-9 rounded-xl object-cover border border-slate-200/80 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 truncate">
                دکتر مریم رضایی
              </div>
              <div className="text-[10px] text-slate-500 truncate">
                متخصص قلب و عروق
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200/60 shrink-0">
            <span>۴.۹</span>
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Doctor SaaS Top Header Component
 */
const DoctorHeader = ({
  isOnline,
  onToggleOnline,
  onOpenMobileMenu,
  onOpenNewPrescription,
  onOpenNewAppointment,
}) => {
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    if (actionMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [actionMenuOpen]);

  return (
    <header className="h-20 shrink-0 bg-white border-b border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] px-4 sm:px-8 flex items-center justify-between z-30 font-rokh select-none">
      {/* RIGHT SIDE: Mobile Menu & Doctor Greeting */}
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden h-10 w-10 rounded-xl text-slate-700 bg-slate-50 border border-slate-200/80 flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="باز کردن منوی پزشک"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <span>دکتر مریم رضایی، روز بخیر</span>
            <span className="text-base select-none">🩺</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5 hidden sm:block">
            امروز ۴ مشاوره تصویری و ۱ مشاوره تخصصی برنامه‌ریزی شده دارید
          </p>
        </div>
      </div>

      {/* LEFT SIDE: Status Toggle, Notification Bell, & Quick Action Button */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Doctor Status Toggle: Online / Offline */}
        <button
          type="button"
          onClick={onToggleOnline}
          className={`h-10 px-3 sm:px-3.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
            isOnline
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100/70'
              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/80'
          }`}
          title="تغییر وضعیت دسترسی به بیماران"
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              isOnline ? 'bg-emerald-600 animate-pulse' : 'bg-slate-400'
            }`}
          />
          <span className="hidden sm:inline">
            وضعیت: {isOnline ? 'آنلاین و آماده مشاوره' : 'آفلاین'}
          </span>
          <span className="sm:hidden">{isOnline ? 'آنلاین' : 'آفلاین'}</span>
        </button>

        {/* Notification Bell with Unread Badge */}
        <button
          type="button"
          className="h-10 w-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-100 flex items-center justify-center text-slate-700 relative transition-colors cursor-pointer"
          aria-label="اعلان‌های مطب"
          title="۳ پیام و نوبت جدید"
        >
          <Bell className="w-4.5 h-4.5 text-slate-600" />
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white absolute top-2 right-2 animate-pulse" />
        </button>

        {/* Quick Logout Button */}
        <button
          type="button"
          onClick={() => logout('/')}
          className="h-10 px-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-100 hover:border-rose-200 flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer"
          title="خروج از سامانه"
        >
          <LogOut className="w-4 h-4 text-slate-500" />
          <span className="hidden md:inline">خروج</span>
        </button>

        {/* Primary Action Button: New Prescription / New Appointment */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setActionMenuOpen(!actionMenuOpen)}
            className="h-10 px-3.5 sm:px-4 bg-teal-800 hover:bg-teal-900 active:scale-[0.98] text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            title="عملیات سریع مطب: ثبت نسخه یا نوبت جدید"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">اقدام سریع +</span>
            <span className="sm:hidden">اقدام +</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-teal-200 transition-transform ${
                actionMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Quick Action Popover Menu */}
          {actionMenuOpen && (
            <div className="absolute left-0 top-12 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 z-50 space-y-1 animate-in fade-in zoom-in-95 duration-100">
              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  if (onOpenNewPrescription) onOpenNewPrescription();
                }}
                className="w-full p-2.5 rounded-xl hover:bg-teal-50 text-right flex items-center gap-3 transition-colors cursor-pointer text-slate-800 hover:text-teal-900"
              >
                <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
                  <Pill className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-black">ثبت نسخه جدید +</div>
                  <div className="text-[10px] text-slate-500">تجویز الکترونیک دارو و استعلام آنلاین</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  if (onOpenNewAppointment) onOpenNewAppointment();
                }}
                className="w-full p-2.5 rounded-xl hover:bg-emerald-50 text-right flex items-center gap-3 transition-colors cursor-pointer text-slate-800 hover:text-emerald-900"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <CalendarPlus className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-black">افزودن نوبت جدید +</div>
                  <div className="text-[10px] text-slate-500">رزرو مستقیم در تقویم کاری پزشک</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

/**
 * Doctor Dashboard Main Layout Architecture
 */
export default function DoctorLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [isAddAppointmentModalOpen, setIsAddAppointmentModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const session = getSession();
    if (!session || !session.isLoggedIn) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const handleOpenNewPrescription = () => {
    navigate('/doctor/prescriptions');
    window.dispatchEvent(new CustomEvent('panah-new-prescription'));
  };

  const handleOpenNewAppointment = () => {
    setIsAddAppointmentModalOpen(true);
  };

  // Safe path detection compatible with React Router and Next.js
  let currentPath = '/doctor/dashboard';
  try {
    const location = useLocation();
    if (location && location.pathname) {
      currentPath = location.pathname;
    }
  } catch {
    if (typeof window !== 'undefined') {
      currentPath = window.location.pathname;
    }
  }

  return (
    <div
      dir="rtl"
      className="flex h-screen overflow-hidden bg-slate-50 font-sans text-slate-900"
      style={{ fontFamily: "'IRANSansXFaNum', 'IRANSansX', 'Vazirmatn', sans-serif" }}
    >
      {/* 1. FIXED DESKTOP SIDEBAR (RTL Right-Hand Side) */}
      <aside
        className="w-72 shrink-0 bg-white border-l border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] hidden lg:flex flex-col z-40"
        aria-label="منوی تخصصی پزشک"
      >
        <DoctorSidebarContent currentPath={currentPath} />
      </aside>

      {/* 2. RESPONSIVE MOBILE DRAWER (For Tablets & Mobile) */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Dimmed Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Slide-out Sidebar Panel */}
          <div className="relative w-72 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col z-50 animate-in slide-in-from-right duration-200">
            <div className="p-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 pr-2">منوی دسترسی مطب</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="h-9 w-9 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="بستن منو"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <DoctorSidebarContent
                currentPath={currentPath}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN CONTENT VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Sticky Top Header */}
        <DoctorHeader
          isOnline={isOnline}
          onToggleOnline={() => setIsOnline(!isOnline)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenNewPrescription={handleOpenNewPrescription}
          onOpenNewAppointment={handleOpenNewAppointment}
        />

        {/* Dynamic Page Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Quick Add Appointment Modal */}
      <QuickAddAppointmentModal
        isOpen={isAddAppointmentModalOpen}
        onClose={() => setIsAddAppointmentModalOpen(false)}
        onSuccess={() => {
          setIsAddAppointmentModalOpen(false);
        }}
      />
    </div>
  );
}
