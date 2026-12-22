"use client";

import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Calendar,
  Clock,
  ChevronLeft,
  Sparkles,
  ShieldCheck,
  Filter,
} from 'lucide-react';
import { MOCK_ARTICLES, getBlogImageUrl } from '../../src/data/articlesData';
import { toPersianDigits } from '@/src/utils/formatters';

const CATEGORIES = [
  'همه دسته‌ها',
  ...Array.from(new Set(MOCK_ARTICLES.map((article) => article.category))),
];

const CATEGORY_COUNTS = MOCK_ARTICLES.reduce(
  (acc, article) => {
    acc[article.category] = (acc[article.category] || 0) + 1;
    return acc;
  },
  { 'همه دسته‌ها': MOCK_ARTICLES.length }
);

export default function ArticlesListPage() {
  const [selectedCategory, setSelectedCategory] = useState('همه دسته‌ها');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOCK_ARTICLES.filter((article) => {
      const matchesCategory =
        selectedCategory === 'همه دسته‌ها' || article.category === selectedCategory;
      const matchesSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.doctor?.name?.toLowerCase().includes(q) ||
        article.tags?.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50/50 py-10 sm:py-14 font-rokh text-slate-900" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 text-teal-800 text-xs font-bold border border-teal-100">
            <BookOpen className="w-4 h-4 text-teal-700" />
            <span>دانشنامه بالینی و آموزش سلامت پناه</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            مقالات تخصصی سلامت و طب سالمندی
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed font-medium">
            مجموعه راهنماهای بالینی نگاشته‌شده توسط برترین پزشکان متخصص جهت پایش بیماری‌های مزمن و ارتقای کیفیت زندگی کهنسالان
          </p>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
          {/* Search Bar */}
          <div className="relative flex items-center bg-slate-50 rounded-2xl border border-slate-200 focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/10 transition-all">
            <Search className="w-5 h-5 text-slate-400 mr-4 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در مقالات: فشار خون، دیابت، آلزایمر، آسم، کبد چرب، پارکینسون، هرم غذایی..."
              className="w-full h-12 bg-transparent text-sm font-medium text-slate-900 px-3 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                پاک‌سازی
              </button>
            )}
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-400 ml-2">دسته‌بندی‌ها:</span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  selectedCategory === cat
                    ? 'bg-teal-800 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/70'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                    selectedCategory === cat
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  {toPersianDigits(CATEGORY_COUNTS[cat] || 0)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold px-1">
            <span>نمایش {toPersianDigits(filteredArticles.length)} مقاله آموزشی</span>
            <span className="text-emerald-700 flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>تمام مقالات دارای تاییدیه علمی هستند</span>
            </span>
          </div>

          {filteredArticles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article) => (
                <Link
                  key={article.id}
                  to={`/articles/${article.id}`}
                  className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all duration-300 overflow-hidden group flex flex-col cursor-pointer"
                >
                  {/* Image */}
                  <div
                    className={`relative aspect-[16/10] overflow-hidden ${
                      article.imageFit === 'contain'
                        ? 'bg-[#cde8ee] flex items-center justify-center p-2'
                        : 'bg-slate-100'
                    }`}
                  >
                    <img
                      src={getBlogImageUrl(article.image || article.imageUrl)}
                      alt={article.title}
                      className={
                        article.imageFit === 'contain'
                          ? 'max-h-full w-auto object-contain group-hover:scale-105 transition-transform duration-500'
                          : 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                      }
                      loading="lazy"
                    />
                    <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-xs text-slate-700 text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-2xs">
                      {article.category}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 flex flex-col flex-1 justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{article.date}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{article.readTime}</span>
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-800 line-clamp-2 leading-relaxed group-hover:text-teal-700 transition-colors">
                        {article.title}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 group-hover:text-teal-900 transition-colors">
                        <span>مطالعه مقاله کامل</span>
                        <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {article.doctor?.name || 'شورای پزشکی'}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-100 space-y-3">
              <p className="text-base font-bold text-slate-700">
                مقاله‌ای متناسب با جستجوی شما یافت نشد.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('همه دسته‌ها');
                }}
                className="text-xs text-teal-800 font-bold hover:underline cursor-pointer"
              >
                پاک کردن فیلترها و مشاهده همه مقالات
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
