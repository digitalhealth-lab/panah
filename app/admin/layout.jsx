"use client";

import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Stethoscope,
  Users,
  ShieldCheck,
  CalendarRange,
  Pill,
  FileText,
  CreditCard,
  LifeBuoy,
  Settings,
  LogOut,
  Bell,
  Search,
  Plus,
  Menu,
  X,
  Shield,
  Activity,
  UserCheck,
  Command,
} from 'lucide-react';
import { logout, getSession } from '../../src/utils/auth';

/**
 * Categorized Navigation Groups for Admin Command Center
 */
const ADMIN_NAVIGATION_GROUPS = [
  {
    title: 'نمای کلی',
    links: [
      {
        id: 'dashboard',
        label: 'داشبورد کلان',
        href: '/admin/dashboard',
        icon: LayoutDashboard,
      },
      {
        id: 'analytics',
        label: 'آمار و گزارش‌ها',
        href: '/admin/analytics',
        icon: BarChart3,
      },
    ],
  },
  {
    title: 'مدیریت کاربران',
    links: [
      {
        id: 'doctors',
        label: 'مدیریت پزشکان',
        href: '/admin/doctors',
        icon: Stethoscope,
        badge: '۳ تایید',
      },
      {
        id: 'patients',
        label: 'مدیریت بیماران',
        href: '/admin/patients',
        icon: Users,
      },
      {
        id: 'roles',
        label: 'نقش‌ها و دسترسی‌ها',
        href: '/admin/roles',
        icon: ShieldCheck,
      },
    ],
  },
  {
    title: 'عملیات و محتوا',
    links: [
      {
        id: 'appointments',
        label: 'لیست تمام نوبت‌ها',
        href: '/admin/appointments',
        icon: CalendarRange,
        badge: '۲۴ فعال',
      },
      {
        id: 'prescriptions',
        label: 'داروخانه و نسخه‌ها',
        href: '/admin/prescriptions',
        icon: Pill,
      },
      {
        id: 'content',
        label: 'دانشنامه سلامت',
        href: '/admin/content',
        icon: FileText,
      },
    ],
  },
  {
    title: 'مالی و پشتیبانی',
    links: [
      {
        id: 'finance',
        label: 'تراکنش‌ها و تسویه‌حساب',
        href: '/admin/finance',
        icon: CreditCard,
      },
      {
        id: 'tickets',
        label: 'تیکت‌های پشتیبانی',
        href: '/admin/tickets',
        icon: LifeBuoy,
        badge: '۵ باز',
      },
    ],
  },
  {
    title: 'سیستم',
    links: [
      {
        id: 'settings',
        label: 'تنظیمات پلتفرم',
        href: '/admin/settings',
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
 * Individual Admin Nav Link
 */
const AdminNavLinkItem = ({ item, active, onClick }) => {
  const Icon = item.icon;

  if (item.id === 'logout') {
    return (
      <button
        type="button"
        onClick={() => {
          onClick?.();
          logout('/');
        }}
        className="group flex items-center justify-between w-full h-10 px-3 rounded-xl transition-all duration-150 text-sm select-none cursor-pointer text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-medium"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-4 h-4 shrink-0 text-rose-500 group-hover:text-rose-600 transition-colors" />
          <span className="truncate">{item.label}</span>
        </div>
      </button>
    );
  }

  return (
    <Link
      to={item.href}
      onClick={onClick}
      className={`group flex items-center justify-between w-full h-10 px-3 rounded-xl transition-all duration-150 text-sm select-none cursor-pointer ${
        active
          ? 'bg-indigo-50 text-indigo-700 font-semibold border-r-4 border-indigo-600 shadow-2xs'
          : item.isDanger
          ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-medium'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon
          className={`w-4 h-4 shrink-0 transition-colors ${
            active
              ? 'text-indigo-600'
              : item.isDanger
              ? 'text-rose-500 group-hover:text-rose-600'
              : 'text-slate-400 group-hover:text-slate-600'
          }`}
        />
        <span className="truncate">{item.label}</span>
      </div>

      {item.badge && (
        <span
          className={`text-[10px] px-2 py-0.5 rounded-md font-semibold shrink-0 ${
            active
              ? 'bg-indigo-200/80 text-indigo-900'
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
 * Admin Sidebar Content Component
 */
const AdminSidebarContent = ({ currentPath, onNavigate }) => {
  return (
    <div className="flex flex-col h-full justify-between p-4 font-rokh select-none">
      {/* 1. BRANDING SECTION */}
      <div>
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-2 py-2 rounded-2xl hover:bg-slate-50 transition-colors group cursor-pointer"
        >
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="پناه - پنل مدیریت"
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
              <span className="text-[10px] font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                راهبری کل
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              مرکز فرماندهی سلامت و مانیتورینگ
            </p>
          </div>
        </Link>

        {/* 2. CATEGORIZED NAVIGATION GROUPS */}
        <div className="mt-4 space-y-4 overflow-y-auto max-h-[calc(100vh-210px)] pr-0.5">
          {ADMIN_NAVIGATION_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="text-[11px] text-slate-400 font-bold mb-1 px-3 uppercase tracking-wider">
                {group.title}
              </div>
              <nav className="space-y-0.5" aria-label={group.title}>
                {group.links.map((link) => {
                  const isActive =
                    currentPath === link.href ||
                    (link.href !== '/admin/dashboard' &&
                      !link.isDanger &&
                      currentPath.startsWith(link.href));

                  return (
                    <AdminNavLinkItem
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

      {/* 3. ADMIN PROFILE BADGE (FOOTER) */}
      <div className="pt-3 border-t border-slate-100">
        <div className="p-2.5 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-black text-xs shrink-0">
              اد
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 truncate">
                مهندس زارع‌پور
              </div>
              <div className="text-[10px] text-slate-500 truncate flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>راهبر ارشد سیستم (SuperAdmin)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Admin Top Header Component with Global Search
 */
const AdminHeader = ({ onOpenMobileMenu }) => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="h-20 shrink-0 bg-white border-b border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] px-4 sm:px-8 flex items-center justify-between z-30 font-rokh select-none gap-4">
      {/* RIGHT SIDE: Mobile Menu Trigger & Admin Greeting */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden h-10 w-10 rounded-xl text-slate-700 bg-slate-50 border border-slate-200/80 flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="باز کردن منوی راهبری"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-1.5">
            <span>مدیریت کل سیستم</span>
            <span className="text-base select-none">⚡️</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5 hidden sm:block">
            سامانه سلامت هوشمند پناه در وضعیت پایدار و آنلاین است
          </p>
        </div>
      </div>

      {/* CENTER: Global Search Bar */}
      <div className="hidden md:flex flex-1 max-w-md mx-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجوی سریع کاربر، پزشک، شناسه فاکتور یا کد ملی..."
            className="w-full h-10 pr-9 pl-12 rounded-xl bg-slate-100/80 border border-slate-200/70 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 bg-white/80 px-1.5 py-0.5 rounded border border-slate-200 font-sans hidden lg:inline">
            ⌘K
          </span>
        </div>
      </div>

      {/* LEFT SIDE: Alerts Bell & Primary Quick Action */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* System Notifications Bell with Unread Badge */}
        <button
          type="button"
          className="h-10 w-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-100 flex items-center justify-center text-slate-700 relative transition-colors cursor-pointer"
          aria-label="هشدارهای سامانه"
          title="۴ هشدار جدید و تایید مدارک"
        >
          <Bell className="w-4.5 h-4.5 text-slate-600" />
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white absolute top-2 right-2 animate-pulse" />
        </button>

        {/* Quick Logout Button */}
        <button
          type="button"
          onClick={() => logout('/')}
          className="h-10 px-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200/80 hover:border-rose-200 flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer"
          title="خروج از سامانه راهبری"
        >
          <LogOut className="w-4 h-4 text-slate-500" />
          <span className="hidden md:inline">خروج</span>
        </button>

        {/* Quick Action Button: Add New User */}
        <button
          type="button"
          className="h-10 px-3.5 sm:px-4 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">افزودن کاربر جدید +</span>
          <span className="sm:hidden">کاربر +</span>
        </button>
      </div>
    </header>
  );
};

/**
 * Main Admin Dashboard Layout Architecture
 */
export default function AdminLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const session = getSession();
    if (!session || !session.isLoggedIn) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  // Safe path detection compatible with React Router and Next.js
  let currentPath = '/admin/dashboard';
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
      className="flex h-screen overflow-hidden bg-slate-50/50 font-sans text-slate-900"
      style={{ fontFamily: "'IRANSansXFaNum', 'IRANSansX', 'Vazirmatn', sans-serif" }}
    >
      {/* 1. FIXED DESKTOP SIDEBAR (RTL Right-Hand Side) */}
      <aside
        className="w-72 shrink-0 bg-white border-l border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hidden lg:flex flex-col z-40"
        aria-label="ناوبری راهبری سیستم"
      >
        <AdminSidebarContent currentPath={currentPath} />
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
              <span className="text-xs font-bold text-slate-500 pr-2">منوی راهبری کل</span>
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
              <AdminSidebarContent
                currentPath={currentPath}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN CONTENT VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Sticky Top Header with Global Search */}
        <AdminHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        {/* Dynamic Page Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
