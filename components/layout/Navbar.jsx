import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  PhoneCall,
  ArrowLeft,
  Menu,
  X,
  Stethoscope,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="w-full">
      {/* 1. TOP ACCESSIBILITY & EMERGENCY BAR */}
      <div className="border-b border-slate-200/70 bg-[#f8f9f8] px-4 py-2 text-xs sm:text-sm text-slate-700">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600 animate-pulse"></span>
            <span className="font-semibold text-slate-800">
              همراه سلامت شما • سامانه ویزیت آنلاین و یادآور هوشمند دارویی
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="tel:115"
              className="text-rose-700 hover:text-rose-800 font-bold transition-colors flex items-center gap-1.5"
            >
              <PhoneCall className="w-4 h-4" />
              <span>اورژانس ۱۱۵</span>
            </a>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="hidden sm:inline text-slate-700 font-medium">
              مشاوره خانواده: ۰۲۱-۸۸۹۹۰۰۰۰
            </span>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#fcfcfb]/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          {/* Brand Identity */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-xs group-hover:bg-teal-800 transition-colors">
              <Heart className="w-6 h-6 fill-white/20" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                پناه
              </div>
              <p className="text-xs text-slate-600 font-medium hidden sm:block">
                ویزیت پزشک و پایش دارو ویژه سالمندان
              </p>
            </div>
          </Link>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-800">
            <Link to="/" className="hover:text-teal-800 transition-colors">
              صفحه نخست
            </Link>
            <a href="/#doctors" className="hover:text-teal-800 transition-colors">
              پزشکان متخصص
            </a>
            <a href="/#articles" className="hover:text-teal-800 transition-colors">
              دانشنامه سلامت
            </a>
            <a href="/#why-us" className="hover:text-teal-800 transition-colors">
              دسترسی‌پذیری
            </a>
          </nav>

          {/* Actions: Login & Mobile Menu Toggle */}
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="group flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 shadow-lg shadow-emerald-900/20 hover:brightness-110 active:scale-[0.98] ring-2 ring-transparent hover:ring-emerald-500/30 transition-all duration-300 text-white text-sm font-semibold cursor-pointer"
            >
              <span>ورود به سامانه</span>
              <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
            </Link>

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

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 animate-in fade-in duration-150">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              صفحه نخست
            </Link>
            <a
              href="/#doctors"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              پزشکان متخصص
            </a>
            <a
              href="/#articles"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              دانشنامه سلامت
            </a>
            <a
              href="/#why-us"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              دسترسی‌پذیری
            </a>
          </div>
        )}
      </header>
    </div>
  );
}
