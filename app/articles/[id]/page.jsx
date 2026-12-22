"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Share2,
  Bookmark,
  Printer,
  Check,
  Stethoscope,
  ShieldCheck,
  Volume2,
  VolumeX,
  Type,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  BookOpen,
  MessageCircle,
  Video,
  Heart,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { MOCK_ARTICLES, getBlogImageUrl } from '../../../src/data/articlesData';
import { toPersianDigits } from '@/src/utils/formatters';

export default function ArticleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Find the requested article or default to first article
  const article =
    MOCK_ARTICLES.find((a) => a.id === id) ||
    MOCK_ARTICLES[0];

  // Accessibility state
  const [fontSizeLevel, setFontSizeLevel] = useState('normal'); // 'normal' | 'large' | 'xlarge'
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Scroll to top on id change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  // Font size class mapping
  const contentFontSizeClass = {
    normal: 'text-base leading-loose',
    large: 'text-lg leading-[2.2]',
    xlarge: 'text-xl leading-[2.4]',
  }[fontSizeLevel];

  // Related articles (prioritize same category, then shared tags, excluding current)
  const relatedArticles = MOCK_ARTICLES.filter((a) => a.id !== article.id)
    .map((candidate) => {
      const sameCategoryScore = candidate.category === article.category ? 10 : 0;
      const sharedTagsScore = (candidate.tags || []).filter((t) =>
        (article.tags || []).includes(t)
      ).length;
      return { candidate, score: sameCategoryScore + sharedTagsScore };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.candidate);

  return (
    <div className="min-h-screen bg-slate-50/50 py-8 sm:py-12 font-rokh text-slate-900" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        {/* 1. Breadcrumbs & Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 font-medium">
          <nav className="flex items-center gap-2">
            <Link to="/" className="hover:text-teal-800 transition-colors">
              صفحه اصلی
            </Link>
            <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            <Link to="/articles" className="hover:text-teal-800 transition-colors">
              دانشنامه سلامت
            </Link>
            <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-teal-800 font-bold truncate max-w-[200px] sm:max-w-xs">
              {article.category}
            </span>
          </nav>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-2xs transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>بازگشت به مقالات</span>
          </button>
        </div>

        {/* 2. Article Hero & Meta Card */}
        <article className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-6">
          {/* Category & Verified Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold border border-teal-100">
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-100">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>تایید بالینی شورای پزشکی پناه</span>
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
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
          </div>

          {/* Article Main Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight tracking-tight">
            {article.title}
          </h1>

          {/* Lead Excerpt */}
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium pb-2 border-b border-slate-100">
            {article.excerpt}
          </p>

          {/* Elderly Accessibility Tool Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70">
            {/* Font Size Adjuster for Elderly */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-bold flex items-center gap-1">
                <Type className="w-4 h-4 text-slate-400" />
                <span>اندازه متن:</span>
              </span>
              <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setFontSizeLevel('normal')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    fontSizeLevel === 'normal'
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  استاندارد
                </button>
                <button
                  type="button"
                  onClick={() => setFontSizeLevel('large')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    fontSizeLevel === 'large'
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  بزرگ
                </button>
                <button
                  type="button"
                  onClick={() => setFontSizeLevel('xlarge')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    fontSizeLevel === 'xlarge'
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  خیلی بزرگ
                </button>
              </div>
            </div>

            {/* Audio Reader & Quick Tools */}
            <div className="flex items-center gap-2">
              {/* Text-to-Speech simulation */}
              <button
                type="button"
                onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isPlayingAudio
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/80'
                }`}
                title="شنیدن خلاصه صوتی مقاله ویژه سالمندان"
              >
                {isPlayingAudio ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span>توقف صوت</span>
                    <span className="flex items-center gap-0.5 mr-1">
                      <span className="w-1 h-3 bg-white rounded-full animate-pulse" />
                      <span className="w-1 h-4 bg-white rounded-full animate-pulse delay-75" />
                      <span className="w-1 h-2 bg-white rounded-full animate-pulse delay-150" />
                    </span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-emerald-600" />
                    <span>شنیدن صوتی مقاله</span>
                  </>
                )}
              </button>

              {/* Share Button */}
              <button
                type="button"
                onClick={handleShare}
                className="h-9 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                title="کپی لینک مقاله"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copiedLink ? 'کپی شد' : 'اشتراک'}</span>
              </button>

              {/* Bookmark Button */}
              <button
                type="button"
                onClick={() => setIsBookmarked(!isBookmarked)}
                className={`h-9 px-3 rounded-xl border text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'bg-amber-50 border-amber-200 text-amber-700 font-bold'
                    : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200/80'
                }`}
                title="نشان‌کردن مقاله در پرونده من"
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500' : ''}`} />
                <span className="hidden sm:inline">{isBookmarked ? 'ذخیره شد' : 'نشان'}</span>
              </button>

              {/* Print Button */}
              <button
                type="button"
                onClick={handlePrint}
                className="h-9 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                title="چاپ نسخه بزرگ و خوانا"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">چاپ</span>
              </button>
            </div>
          </div>

          {/* Hero Image */}
          <div
            className={`relative rounded-3xl overflow-hidden aspect-[16/9] border border-slate-100 shadow-sm ${
              article.imageFit === 'contain'
                ? 'bg-[#cde8ee] flex items-center justify-center p-4'
                : 'bg-slate-100'
            }`}
          >
            <img
              src={getBlogImageUrl(article.image || article.imageUrl)}
              alt={article.title}
              className={
                article.imageFit === 'contain'
                  ? 'max-h-full w-auto object-contain'
                  : 'w-full h-full object-cover'
              }
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-4 right-4 bg-slate-900/80 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-xl font-medium">
              تصویر تشخیصی و آموزشی سامانه سلامت پناه
            </div>
          </div>

          {/* Key Takeaways Box (خلاصه نکات طلایی برای سالمندان و همراهان) */}
          {article.keyTakeaways && article.keyTakeaways.length > 0 && (
            <div className="p-6 rounded-3xl bg-emerald-50/70 border border-emerald-200/80 space-y-3.5">
              <div className="flex items-center gap-2 text-emerald-900 font-black text-base sm:text-lg">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <span>نکات طلایی و خلاصه کاربردی برای خانواده‌ها</span>
              </div>
              <ul className="space-y-2.5 text-sm sm:text-base text-emerald-950 font-medium">
                {article.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 3. Main Content Sections */}
          <div className={`space-y-8 text-slate-800 ${contentFontSizeClass}`}>
            {article.sections &&
              article.sections.map((section) => {
                const isHighlighted = section.highlight === 'danger' || section.highlight === 'warning';
                const highlightClasses =
                  section.highlight === 'danger'
                    ? 'p-5 sm:p-6 rounded-3xl bg-rose-50/75 border border-rose-200/90'
                    : section.highlight === 'warning'
                    ? 'p-5 sm:p-6 rounded-3xl bg-amber-50/75 border border-amber-200/90'
                    : '';

                return (
                  <section key={section.id} className={`space-y-3 ${highlightClasses}`}>
                    <h2
                      className={`text-xl sm:text-2xl font-black pb-2 flex items-center gap-2 ${
                        isHighlighted
                          ? section.highlight === 'danger'
                            ? 'text-rose-900 border-b border-rose-200/80'
                            : 'text-amber-900 border-b border-amber-200/80'
                          : 'text-slate-900 pt-3 border-b border-slate-100'
                      }`}
                    >
                      {isHighlighted && (
                        <AlertTriangle
                          className={`w-6 h-6 shrink-0 ${
                            section.highlight === 'danger' ? 'text-rose-600' : 'text-amber-600'
                          }`}
                        />
                      )}
                      <span>{section.title}</span>
                    </h2>

                    {section.content && (
                      <p className="text-slate-700 whitespace-pre-line">
                        {section.content}
                      </p>
                    )}

                    {/* Optional inline section image */}
                    {section.image && (
                      <figure className="my-4 rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-50 shadow-2xs">
                        <div className={section.imageFit === 'contain' ? 'p-4 flex justify-center bg-white' : 'aspect-[16/9] overflow-hidden bg-slate-100'}>
                          <img
                            src={getBlogImageUrl(section.image)}
                            alt={section.imageCaption || section.title}
                            className={section.imageFit === 'contain' ? 'max-h-[380px] w-auto object-contain rounded-xl' : 'w-full h-full object-cover'}
                            loading="lazy"
                          />
                        </div>
                        {section.imageCaption && (
                          <figcaption className="px-4 py-2.5 text-xs text-slate-500 font-medium border-t border-slate-100 bg-slate-50/80">
                            {section.imageCaption}
                          </figcaption>
                        )}
                      </figure>
                    )}

                    {/* Bullet points if present */}
                    {section.bulletPoints && section.bulletPoints.length > 0 && (
                      <ul className="space-y-2 pr-5 list-disc text-slate-700">
                        {section.bulletPoints.map((bp, bpIdx) => (
                          <li key={bpIdx} className="leading-relaxed">
                            {bp}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Grouped subsections (e.g. الف/ب/ج/د or categorized guidance blocks) */}
                    {section.subSections && section.subSections.length > 0 && (
                      <div className="space-y-4 pt-1">
                        {section.subSections.map((sub, subIdx) => (
                          <div
                            key={subIdx}
                            className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-2"
                          >
                            <h3 className="font-bold text-slate-900">
                              {sub.title}
                            </h3>
                            {sub.bulletPoints && sub.bulletPoints.length > 0 && (
                              <ul className="space-y-1.5 pr-5 list-disc text-slate-700">
                                {sub.bulletPoints.map((bp, bpIdx) => (
                                  <li key={bpIdx} className="leading-relaxed">
                                    {bp}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Optional trailing clinical note */}
                    {section.note && (
                      <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-amber-950 text-sm sm:text-base font-medium leading-relaxed">
                        {section.note}
                      </div>
                    )}

                    {/* Alert if present */}
                    {section.alert && (
                      <div
                        className={`p-5 rounded-2xl border flex items-start gap-3 mt-4 ${
                          section.alert.type === 'danger'
                            ? 'bg-rose-50/80 border-rose-200/90 text-rose-900'
                            : 'bg-amber-50/80 border-amber-200/90 text-amber-900'
                        }`}
                      >
                        <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <div className="font-bold text-sm sm:text-base">
                            {section.alert.title}
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                            {section.alert.description}
                          </p>
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}
          </div>

          {/* Educational Visual Gallery (when article has multiple matching images) */}
          {article.gallery && article.gallery.length > 0 && (
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-teal-700" />
                <span>تصاویر آموزشی تکمیلی</span>
              </h3>
              <div className={`grid grid-cols-1 ${article.gallery.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'} gap-4`}>
                {article.gallery.map((item, idx) => (
                  <figure
                    key={idx}
                    className="rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-50 flex flex-col"
                  >
                    <div className={`aspect-[16/10] overflow-hidden ${item.fit === 'contain' ? 'bg-white p-2 flex items-center justify-center' : 'bg-slate-100'}`}>
                      <img
                        src={getBlogImageUrl(item.image)}
                        alt={item.caption || article.title}
                        className={item.fit === 'contain' ? 'max-h-full w-auto object-contain' : 'w-full h-full object-cover'}
                        loading="lazy"
                      />
                    </div>
                    {item.caption && (
                      <figcaption className="p-3 text-xs text-slate-600 font-medium leading-relaxed border-t border-slate-100">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-400">برچسب‌ها:</span>
              {article.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-slate-100 text-slate-700 text-xs rounded-xl font-medium border border-slate-200/60"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* 4. Doctor Author Profile Card */}
          {article.doctor && (
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 mt-6">
              <div className="flex items-center gap-4">
                <img
                  src={article.doctor.avatar}
                  alt={article.doctor.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-teal-200 shadow-2xs shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      نگارش و بازبینی علمی: {article.doctor.name}
                    </h3>
                    <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md font-bold flex items-center gap-1 border border-amber-100">
                      <Star className="w-3 h-3 fill-amber-500" />
                      <span>{toPersianDigits(article.doctor.rating)}</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    {article.doctor.title} • نظام پزشکی: {article.doctor.medicalCode}
                  </p>
                  <p className="text-xs text-slate-500">
                    وابستگی بالینی: {article.doctor.hospital}
                  </p>
                </div>
              </div>

              <Link
                to={`/doctors/${article.doctor.id}`}
                className="w-full sm:w-auto h-11 px-5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shrink-0 shadow-xs cursor-pointer"
              >
                <Video className="w-4 h-4" />
                <span>رزرو مشاوره با این پزشک</span>
                <ChevronLeft className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* 5. Frequently Asked Questions (FAQ) Accordion */}
          {article.faqs && article.faqs.length > 0 && (
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-teal-700" />
                <span>پرسش‌های پرتکرار بیماران در این زمینه</span>
              </h3>

              <div className="space-y-3">
                {article.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-1.5"
                  >
                    <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-teal-600" />
                      <span>{faq.question}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pr-4">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* 6. Related Articles Grid */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                سایر مقالات مرتبط در دانشنامه سلامت
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                راهنماهای بالینی دیگر که مطالعه آن‌ها برای سلامت شما مفید است
              </p>
            </div>

            <Link
              to="/articles"
              className="text-xs font-bold text-teal-800 hover:text-teal-950 flex items-center gap-1"
            >
              <span>مشاهده همه مقالات</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                to={`/articles/${rel.id}`}
                className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all p-4 flex flex-col justify-between group cursor-pointer"
              >
                <div className="space-y-3">
                  <div
                    className={`relative aspect-[16/10] rounded-xl overflow-hidden ${
                      rel.imageFit === 'contain'
                        ? 'bg-[#cde8ee] flex items-center justify-center p-1.5'
                        : 'bg-slate-100'
                    }`}
                  >
                    <img
                      src={getBlogImageUrl(rel.image || rel.imageUrl)}
                      alt={rel.title}
                      className={
                        rel.imageFit === 'contain'
                          ? 'max-h-full w-auto object-contain group-hover:scale-105 transition-transform duration-300'
                          : 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-300'
                      }
                      loading="lazy"
                    />
                    <span className="absolute top-2 right-2 bg-white/90 backdrop-blur-xs text-[10px] font-bold text-slate-700 px-2 py-0.5 rounded-md">
                      {rel.category}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-2 leading-relaxed">
                    {rel.title}
                  </h4>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {rel.excerpt}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-teal-800 font-bold">
                  <span>مطالعه مقاله</span>
                  <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
