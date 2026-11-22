import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  HeartPulse,
  Brain,
  Pill,
  Bone,
  Moon,
  Droplet,
  Eye,
  ChevronLeft,
  Sparkles,
  Stethoscope,
  Search,
  CheckCircle2,
  CalendarCheck,
} from 'lucide-react';
import { DOCTOR_CATEGORIES, POPULAR_SPECIALTY_TAGS } from '../../data/categories.js';
import { toPersianDigits } from '../../utils/formatters';

const ICON_MAP = {
  Activity,
  HeartPulse,
  Brain,
  Pill,
  Bone,
  Moon,
  Droplet,
  Eye,
};

export default function DoctorMegaMenu({ onClose }) {
  const navigate = useNavigate();
  const [activeCategoryId, setActiveCategoryId] = useState(DOCTOR_CATEGORIES[0]?.id || 'geriatrics');
  const [searchFilter, setSearchFilter] = useState('');

  const activeCategory = DOCTOR_CATEGORIES.find((c) => c.id === activeCategoryId) || DOCTOR_CATEGORIES[0];

  const handleSelectSubcategory = (category, sub) => {
    if (onClose) onClose();
    navigate(`/doctors?category=${category.id}&sub=${encodeURIComponent(sub.filterQuery || sub.title)}`);
  };

  const handleSelectCategory = (category) => {
    if (onClose) onClose();
    navigate(`/doctors?category=${category.id}`);
  };

  const handleViewAllDoctors = () => {
    if (onClose) onClose();
    navigate('/doctors');
  };

  // Filter subcategories if user types in search
  const filteredSubcategories = searchFilter.trim()
    ? activeCategory.subcategories.filter((s) =>
        s.title.toLowerCase().includes(searchFilter.toLowerCase().trim())
      )
    : activeCategory.subcategories;

  const ActiveIcon = ICON_MAP[activeCategory.iconName] || Stethoscope;

  return (
    <div
      className="w-full bg-white border-b border-slate-200/80 shadow-2xl font-rokh text-slate-900 transition-all duration-200"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        
        {/* 1. TOP HEADER STRIP */}
        <div className="pb-3.5 mb-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600 animate-pulse" />
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2.5">
              <span>دسته‌بندی جامع تخصص‌های پزشکی و خدمات درمان سالمندان</span>
              <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-md border border-teal-100">
                {DOCTOR_CATEGORIES.length} تخصص اصلی • بیش از ۴۰ زیرمجموعه درمانی
              </span>
            </h3>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleViewAllDoctors}
              className="text-xs font-bold text-teal-800 hover:text-teal-900 flex items-center gap-1.5 group transition-colors cursor-pointer"
            >
              <span>مشاهده همه پزشکان آماده مشاوره</span>
              <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            </button>
          </div>
        </div>

        {/* 2. MAIN 2-COLUMN MEGA MENU BODY */}
        <div className="grid grid-cols-12 min-h-[420px] gap-6">
          
          {/* RIGHT COLUMN: MAIN CATEGORIES (Specialty Tabs) */}
          <div className="col-span-12 lg:col-span-4 lg:border-l lg:border-slate-100 lg:pl-6 space-y-1 overflow-y-auto max-h-[480px]">
            <div className="text-[11px] font-bold text-slate-400 px-3 py-1 uppercase tracking-wider mb-1">
              شاخه تخصصی مورد نظر را انتخاب کنید:
            </div>

            {DOCTOR_CATEGORIES.map((cat) => {
              const IconComponent = ICON_MAP[cat.iconName] || Stethoscope;
              const isSelected = cat.id === activeCategoryId;

              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => setActiveCategoryId(cat.id)}
                  onClick={() => handleSelectCategory(cat)}
                  className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all duration-150 border ${
                    isSelected
                      ? 'bg-teal-50/80 border-teal-200 text-teal-950 font-bold shadow-2xs'
                      : 'border-transparent hover:bg-slate-50 hover:border-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-teal-700 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 group-hover:bg-teal-50 group-hover:text-teal-700'
                      }`}
                    >
                      <IconComponent className="w-4.5 h-4.5" />
                    </div>

                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate flex items-center gap-1.5">
                        <span>{cat.title}</span>
                        {cat.badge && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-100 group-hover:bg-teal-50 group-hover:text-teal-800 transition-colors">
                            {cat.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5 font-normal">
                        {toPersianDigits(cat.subcategories.length)} زیرشاخه تخصصی
                      </div>
                    </div>
                  </div>

                  <ChevronLeft
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected
                        ? 'text-teal-700 -translate-x-1'
                        : 'text-slate-300 group-hover:text-slate-500 group-hover:-translate-x-0.5'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* LEFT COLUMN: ACTIVE CATEGORY DETAILS & SUBCATEGORIES GRID */}
          <div className="col-span-12 lg:col-span-8 flex flex-col justify-between">
            <div className="space-y-4">
              
              {/* Active Category Header Card */}
              <div className="flex items-start justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 text-teal-800 flex items-center justify-center shadow-2xs shrink-0">
                    <ActiveIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-base text-slate-900">
                        {activeCategory.title}
                      </h4>
                      <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-100">
                        {activeCategory.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 font-normal">
                      {activeCategory.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectCategory(activeCategory)}
                  className="shrink-0 text-xs font-bold text-teal-800 bg-teal-50/80 hover:bg-teal-100 px-3.5 py-2 rounded-xl border border-teal-100 transition-colors cursor-pointer"
                >
                  مشاهده همه پزشکان این بخش
                </button>
              </div>

              {/* Subcategories Search Filter */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder={`جستجو در بین بیماری‌ها و خدمات ${activeCategory.title}...`}
                  className="w-full h-9 pr-9 pl-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-teal-700"
                />
                {searchFilter && (
                  <button
                    type="button"
                    onClick={() => setSearchFilter('')}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 px-1"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Subcategories List Grid */}
              <div>
                <div className="text-[11px] font-bold text-slate-500 mb-2 flex items-center justify-between">
                  <span>زیردسته‌ها و بیماری‌های قابل درمان و مشاوره:</span>
                  <span className="text-[10px] text-teal-700 font-semibold bg-teal-50 px-2 py-0.5 rounded-md">
                    برای فیلتر و رزرو نوبت کلیک کنید
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-0.5">
                  {filteredSubcategories.length === 0 ? (
                    <div className="col-span-2 text-center py-6 text-xs text-slate-400">
                      موردی با عنوان «{searchFilter}» در این دسته‌بندی یافت نشد.
                    </div>
                  ) : (
                    filteredSubcategories.map((sub) => (
                      <div
                        key={sub.id}
                        onClick={() => handleSelectSubcategory(activeCategory, sub)}
                        className="group p-2.5 rounded-xl border border-slate-100 bg-slate-50/40 hover:bg-teal-50/50 hover:border-teal-200 transition-all duration-150 cursor-pointer flex items-center justify-between shadow-2xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-600 group-hover:scale-125 transition-transform shrink-0" />
                          <span className="text-xs font-bold text-slate-800 group-hover:text-teal-900 truncate">
                            {sub.title}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1 shrink-0 text-[10px] text-slate-500 font-medium bg-white px-2 py-0.5 rounded-md border border-slate-100 group-hover:border-teal-100">
                          <span>{toPersianDigits(sub.count)} پزشک</span>
                          <ChevronLeft className="w-3 h-3 text-slate-400 group-hover:text-teal-700 group-hover:-translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Quick Feature Highlights */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 bg-slate-50/50 p-2.5 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-slate-700 font-medium text-[11px]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>پزشکان دارای تاییدیه نظام پزشکی و سوابق پیگیری</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 font-medium text-[11px] hidden sm:flex">
                  <CalendarCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>مشاوره تصویری، صوتی و مشاوره در منزل</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectCategory(activeCategory)}
                className="font-bold text-teal-800 hover:text-teal-950 flex items-center gap-1 text-xs cursor-pointer"
              >
                <span>فهرست کامل پزشکان</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

        {/* 3. BOTTOM POPULAR TAGS STRIP */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="font-bold text-slate-400 shrink-0 text-[11px]">
            کلیدواژه‌های پرجستجو:
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {POPULAR_SPECIALTY_TAGS.map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => {
                  if (onClose) onClose();
                  navigate(`/doctors?category=${tag.categoryId}&sub=${encodeURIComponent(tag.label)}`);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/70 text-slate-700 hover:border-teal-300 hover:text-teal-800 hover:bg-teal-50/60 text-[11px] font-medium transition-colors cursor-pointer"
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
