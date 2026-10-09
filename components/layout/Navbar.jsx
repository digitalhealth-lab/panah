import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  PhoneCall,
  ArrowLeft,
  Menu,
  X,
  Stethoscope,
  BookOpen,
  ShieldCheck,
  ChevronDown,
  Layers,
  Sparkles,
} from 'lucide-react';
import DoctorMegaMenu from '../../src/components/layout/DoctorMegaMenu.jsx';
import { DOCTOR_CATEGORIES } from '../../src/data/categories.js';
import { toPersianDigits } from '../../src/utils/formatters';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileExpandedCat, setMobileExpandedCat] = useState(null);
  const menuTimerRef = useRef(null);
  const navigate = useNavigate();

  const handleMouseEnter = () => {
    if (menuTimerRef.current) clearTimeout(menuTimerRef.current);
    setMegaMenuOpen(true);
  };

  const handleMouseLeave = () => {
    menuTimerRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 220);
  };

  useEffect(() => {
    return () => {
      if (menuTimerRef.current) clearTimeout(menuTimerRef.current);
    };
  }, []);

  return (
    <div
      className="w-full font-rokh relative z-50"
      style={{ fontFamily: "'rokh', 'Rokh', 'Rokh Pro', 'Vazirmatn', sans-serif" }}
    >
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
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-800">
            <Link to="/" className="hover:text-teal-800 transition-colors">
              صفحه نخست
            </Link>

            {/* Mega Menu Trigger for Doctor Categories */}
            <div
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                className={`flex items-center gap-1.5 py-2 px-3 rounded-xl transition-all font-bold cursor-pointer ${
                  megaMenuOpen
                    ? 'text-teal-900 bg-teal-50 shadow-2xs'
                    : 'text-slate-800 hover:text-teal-800 hover:bg-slate-100/70'
                }`}
                aria-expanded={megaMenuOpen}
              >
                <Stethoscope className="w-4 h-4 text-teal-700" />
                <span>دسته‌بندی پزشکان و تخصص‌ها</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                    megaMenuOpen ? 'rotate-180 text-teal-700' : ''
                  }`}
                />
              </button>
            </div>

            <Link to="/doctors" className="hover:text-teal-800 transition-colors">
              لیست پزشکان و تخصص‌ها
            </Link>
            <Link to="/articles" className="hover:text-teal-800 transition-colors">
              دانشنامه سلامت
            </Link>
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

        {/* Full-Width Desktop Mega Menu Overlay */}
        {megaMenuOpen && (
          <>
            {/* Backdrop Dimmer */}
            <div
              className="hidden md:block fixed inset-0 top-[116px] bg-slate-900/20 backdrop-blur-[1px] z-40 transition-opacity"
              onClick={() => setMegaMenuOpen(false)}
            />

            <div
              className="hidden md:block absolute top-full left-0 right-0 w-full z-50 animate-in fade-in slide-in-from-top-1 duration-150"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <DoctorMegaMenu onClose={() => setMegaMenuOpen(false)} />
            </div>
          </>
        )}

        {/* Mobile Dropdown Menu with Accordion for Categories & Subcategories */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 animate-in fade-in duration-150 max-h-[80vh] overflow-y-auto">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              صفحه نخست
            </Link>

            {/* Mobile Categories & Subcategories Accordion */}
            <div className="border border-slate-200/90 rounded-2xl overflow-hidden bg-slate-50/50">
              <div className="px-3.5 py-2.5 font-bold text-xs text-slate-700 bg-slate-100/80 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-teal-700" />
                  <span>دسته‌بندی تخصص‌های پزشکان</span>
                </span>
                <span className="text-[10px] bg-teal-100 text-teal-800 font-semibold px-2 py-0.5 rounded-full">
                  {toPersianDigits(DOCTOR_CATEGORIES.length)} تخصص
                </span>
              </div>

              <div className="p-1 space-y-1">
                {DOCTOR_CATEGORIES.map((cat) => {
                  const isExpanded = mobileExpandedCat === cat.id;

                  return (
                    <div key={cat.id} className="rounded-xl overflow-hidden bg-white border border-slate-200/80">
                      <button
                        type="button"
                        onClick={() => setMobileExpandedCat(isExpanded ? null : cat.id)}
                        className="w-full px-3 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-teal-600" />
                          <span>{cat.title}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-400">
                          <span className="text-[10px] font-medium text-slate-500">
                            {toPersianDigits(cat.subcategories.length)} زیردسته
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform ${
                              isExpanded ? 'rotate-180 text-teal-700' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="p-2 pt-0 bg-slate-50/80 border-t border-slate-100 space-y-1">
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMenuOpen(false);
                              navigate(`/?cat=${cat.id}#doctors`);
                              setTimeout(() => {
                                const el = document.getElementById('doctors');
                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                              }, 100);
                            }}
                            className="w-full text-right px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 transition-colors flex items-center justify-between"
                          >
                            <span>مشاهده همه پزشکان {cat.title}</span>
                            <ArrowLeft className="w-3 h-3" />
                          </button>

                          {cat.subcategories.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                setMobileMenuOpen(false);
                                navigate(`/?cat=${cat.id}&sub=${encodeURIComponent(sub.filterQuery || sub.title)}#doctors`);
                                setTimeout(() => {
                                  const el = document.getElementById('doctors');
                                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                                }, 100);
                              }}
                              className="w-full text-right px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-700 hover:text-teal-800 hover:bg-white transition-colors flex items-center justify-between"
                            >
                              <span>{sub.title}</span>
                              <span className="text-[9px] text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded">
                                {toPersianDigits(sub.count)}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <Link
              to="/doctors"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-teal-800 bg-teal-50/60 hover:bg-teal-50"
            >
              لیست پزشکان و تخصص‌ها
            </Link>
            <Link
              to="/articles"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              دانشنامه سلامت
            </Link>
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
