"use client";

import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Pill,
  CalendarDays,
  FileText,
  Settings,
  LogOut,
  Bell,
  Heart,
  PhoneCall,
  Menu,
  X,
  Calendar,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { logout, getSession } from '../../src/utils/auth';

/**
 * Universal Navigation Link wrapper:
 * Compatible with React Router DOM in this environment and easily portable to Next.js
 */
const NavItem = ({ href, active, icon: Icon, label, badge, isDanger = false, onClick, isAction = false }) => {
  if (isAction) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`group flex items-center justify-between w-full h-14 px-4 rounded-2xl transition-all duration-200 text-base lg:text-lg select-none cursor-pointer ${
          isDanger
            ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-medium'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
        }`}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <Icon
            className={`w-6 h-6 shrink-0 transition-colors ${
              isDanger
                ? 'text-rose-500 group-hover:text-rose-600'
                : 'text-slate-400 group-hover:text-slate-700'
            }`}
          />
          <span className="truncate">{label}</span>
        </div>
      </button>
    );
  }

  return (
    <Link
      to={href}
      onClick={onClick}
      className={`group flex items-center justify-between w-full h-14 px-4 rounded-2xl transition-all duration-200 text-base lg:text-lg select-none cursor-pointer ${
        active
          ? 'bg-emerald-50 text-emerald-800 font-bold border-r-4 border-emerald-500 shadow-2xs'
          : isDanger
          ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-medium'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <Icon
          className={`w-6 h-6 shrink-0 transition-colors ${
            active
              ? 'text-emerald-700'
              : isDanger
              ? 'text-rose-500 group-hover:text-rose-600'
              : 'text-slate-400 group-hover:text-slate-700'
          }`}
        />
        <span className="truncate">{label}</span>
      </div>

      {badge && (
        <span
          className={`text-xs px-2.5 py-0.5 rounded-full font-bold shrink-0 ${
            active
              ? 'bg-emerald-200/80 text-emerald-900'
              : 'bg-slate-150 text-slate-600 bg-slate-100 group-hover:bg-slate-200'
          }`}
        >
          {badge}
        </span>
      )}
    </Link>
  );
};

/**
 * Sidebar Navigation Links definition
 */
const NAV_LINKS = [
  {
    id: 'dashboard',
    label: 'داشبورد',
    href: '/patient/dashboard',
    icon: LayoutDashboard,
  },
  {
    id: 'medications',
    label: 'داروهای من',
    href: '/patient/medications',
    icon: Pill,
    badge: '۲ امروز',
  },
  {
    id: 'appointments',
    label: 'نوبت‌های من',
    href: '/patient/appointments',
    icon: CalendarDays,
    badge: '۱ نوبت',
  },
  {
    id: 'records',
    label: 'پرونده پزشکی',
    href: '/patient/records',
    icon: FileText,
  },
];

/**
 * Sidebar Content Component
 */
const SidebarContent = ({ currentPath, onNavigate }) => {
  return (
    <div className="flex flex-col h-full justify-between p-4 sm:p-5 select-none font-rokh">
      {/* 1. TOP BRANDING SECTION */}
      <div className="space-y-6">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-2 py-1.5 rounded-2xl hover:bg-slate-50/80 transition-colors group cursor-pointer"
        >
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="پناه - پنل بیمار"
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
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                بیمار
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              سامانه سلامت و مشاوره سالمندان
            </p>
          </div>
        </Link>

        {/* 2. PRIMARY NAVIGATION LINKS */}
        <nav className="space-y-1.5" aria-label="منوی اصلی بیمار">
          {NAV_LINKS.map((item) => {
            const isActive =
              currentPath === item.href ||
              (item.href !== '/patient/dashboard' && currentPath.startsWith(item.href));

            return (
              <NavItem
                key={item.id}
                href={item.href}
                label={item.label}
                icon={item.icon}
                badge={item.badge}
                active={isActive}
                onClick={onNavigate}
              />
            );
          })}
        </nav>
      </div>

      {/* 3. BOTTOM SECTION: SETTINGS, LOGOUT & HELPLINE */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <div className="space-y-1">
          <NavItem
            href="/patient/settings"
            label="تنظیمات"
            icon={Settings}
            active={currentPath.startsWith('/patient/settings')}
            onClick={onNavigate}
          />

          <NavItem
            label="خروج از حساب"
            icon={LogOut}
            isDanger={true}
            isAction={true}
            onClick={() => {
              onNavigate?.();
              logout('/');
            }}
          />
        </div>

        {/* Accessible Elder Helpline Card */}
        <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
          <div className="flex items-center gap-2 text-emerald-900 text-xs font-bold">
            <PhoneCall className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>پشتیبانی تلفنی سامانه</span>
          </div>
          <p className="text-[11px] text-emerald-800/80 leading-relaxed font-medium">
            در صورت بروز هرگونه مشکل یا نیاز به راهنمایی در نوبت‌گیری:
          </p>
          <a
            href="tel:02188990000"
            className="flex items-center justify-center gap-2 h-11 w-full rounded-xl bg-white border border-emerald-200/80 text-emerald-800 text-xs font-bold hover:bg-emerald-50 transition-colors shadow-2xs"
          >
            <span>تماس با پشتیبانی (۰۲۱-۸۸۹۹۰۰۰۰)</span>
          </a>
        </div>
      </div>
    </div>
  );
};

/**
 * Top Header Component
 */
const PatientHeader = ({ onOpenMobileMenu }) => {
  return (
    <header className="h-20 shrink-0 bg-white border-b border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] px-4 sm:px-8 flex items-center justify-between z-30 font-rokh select-none">
      {/* RIGHT SIDE: Mobile Menu Button & Warm Patient Greeting */}
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden h-12 w-12 rounded-xl text-slate-700 bg-slate-50 border border-slate-200/80 flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="باز کردن منوی ناوبری"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div>
          <h1 className="text-lg sm:text-xl font-black text-slate-800 flex items-center gap-2">
            <span>سلام، حاج احمد رضایی</span>
            <span className="text-amber-500 text-base select-none">☀️</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5 hidden sm:block">
            روز آرام و پرنشاطی داشته باشید • وضعیت سلامت شما تحت پایش است
          </p>
        </div>
      </div>

      {/* LEFT SIDE: Persian Date, Emergency Action, Notification & Logout */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Persian Date Badge */}
        <div className="hidden sm:flex items-center gap-2 h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-slate-700 text-sm font-bold">
          <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>۲۴ مهر ۱۴۰۵</span>
        </div>

        {/* Emergency Quick Action */}
        <a
          href="tel:115"
          className="hidden md:flex items-center gap-1.5 h-12 px-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-colors"
          title="تماس فوری با اورژانس ۱۱۵"
        >
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>اورژانس ۱۱۵</span>
        </a>

        {/* Notification Bell with soft indicator */}
        <button
          type="button"
          className="h-12 w-12 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-100 flex items-center justify-center text-slate-700 relative transition-colors cursor-pointer"
          aria-label="اعلان‌ها و یادآوری‌ها"
          title="۲ اعلان جدید"
        >
          <Bell className="w-5 h-5 text-slate-600" />
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white absolute top-3 right-3 animate-pulse" />
        </button>

        {/* Logout Quick Action */}
        <button
          type="button"
          onClick={() => logout('/')}
          className="h-12 px-3 sm:px-3.5 rounded-2xl bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-100 hover:border-rose-200 flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer"
          title="خروج از حساب کاربری"
        >
          <LogOut className="w-4 h-4 text-slate-500" />
          <span className="hidden sm:inline">خروج</span>
        </button>
      </div>
    </header>
  );
};

/**
 * Main Patient Dashboard Layout
 */
export default function PatientLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const session = getSession();
    if (!session || !session.isLoggedIn) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  // Safe path detection compatible with React Router and Next.js
  let currentPath = '/patient/dashboard';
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
      {/* 1. FIXED DESKTOP SIDEBAR */}
      <aside
        className="w-72 shrink-0 bg-white border-l border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] hidden lg:flex flex-col z-40"
        aria-label="ناوبری پنل بیمار"
      >
        <SidebarContent currentPath={currentPath} />
      </aside>

      {/* 2. RESPONSIVE MOBILE DRAWER (For Tablets & Phones) */}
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
            {/* Close Button Header */}
            <div className="p-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 pr-2">منوی دسترسی سریع</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="h-10 w-10 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="بستن منو"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <SidebarContent
                currentPath={currentPath}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN CONTENT VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <PatientHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
