"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Heart,
  Calendar as CalendarIcon,
  Video,
  PhoneCall,
  Clock as ClockIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Bell,
  Stethoscope,
  ChevronDown,
  X,
  Check,
  Pill,
  BookOpen,
  LogIn,
  ArrowLeft,
  Search,
  Search as SearchIcon,
  Star,
  Activity,
  HeartPulse,
  MapPin,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { DOCTOR_CATEGORIES } from "../src/data/categories.js";
import { MOCK_ARTICLES } from "../src/data/articlesData.js";
import { toPersianDigits } from "../src/utils/formatters";

const CATEGORIES = [
  { id: "all", label: "همه متخصصان" },
  ...DOCTOR_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: cat.title,
    subcategories: cat.subcategories,
  })),
];

const DOCTORS = [
  {
    id: "doc-1",
    name: "دکتر مریم رضایی",
    specialty: "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
    category: "cardiology",
    categoryLabel: "قلب و عروق",
    councilCode: "ن-۸۴۹۱۲",
    hospital: "بیمارستان تخصصی قلب شهید رجایی",
    rating: 4.9,
    consultationCount: "۲,۱۵۰",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "امروز، ۱۷:۰۰",
    consultationTypes: ["ویزیت تصویری", "تماس تلفنی"],
    bio: "پایش فشار خون مقاوم، نارسایی قلبی و تنظیم داروهای ضد انعقاد در سنین بالا.",
    focusDiseases: [
      "فشار خون",
      "نارسایی قلبی",
      "تپش قلب",
      "چربی خون",
      "گرفتگی عروق",
    ],
  },
  {
    id: "doc-2",
    name: "دکتر علیرضا صادقی",
    specialty: "متخصص مغز و اعصاب، آلزایمر و سلامت حافظه",
    category: "neurology",
    categoryLabel: "مغز و اعصاب",
    councilCode: "ن-۷۲۶۵۱",
    hospital: "مرکز تحقیقات مغز و اعصاب ایران",
    rating: 4.8,
    consultationCount: "۱,۶۸۰",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "امروز، ۱۸:۳۰",
    consultationTypes: ["ویزیت تصویری", "تلفنی"],
    bio: "ارزیابی افت حافظه، لرزش دست (پارکینسون) و پیشگیری از پیشرفت اختلالات شناختی.",
    focusDiseases: ["تست حافظه", "آلزایمر", "پارکینسون", "لرزش دست", "سرگیجه"],
  },
  {
    id: "doc-3",
    name: "دکتر بهروز مرادی",
    specialty: "متخصص طب سالمندی و توانبخشی حرکتی مفاصل",
    category: "geriatrics",
    categoryLabel: "طب سالمندی و مفاصل",
    councilCode: "ن-۵۶۱۹۰",
    hospital: "مرکز جامع توانبخشی سالمندان",
    rating: 4.9,
    consultationCount: "۲,۸۴۰",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "فردا، ۱۰:۰۰",
    consultationTypes: ["ویزیت تصویری", "تلفنی"],
    bio: "پیشگیری از زمین‌خوردن، درمان پوکی استخوان شدید و آرتروز زانو بدون جراحی سنگین.",
    focusDiseases: [
      "پوکی استخوان",
      "درد مفاصل",
      "آرتروز زانو",
      "کمردرد",
      "زمین‌خوردن سالمندان",
    ],
  },
  {
    id: "doc-4",
    name: "دکتر سارا کاظمی",
    specialty: "فوق‌تخصص غدد، متابولیسم و دیابت سالمندی",
    category: "endocrinology",
    categoryLabel: "دیابت و غدد",
    councilCode: "ن-۹۱۰۳۴",
    hospital: "پژوهشگاه علوم غدد و متابولیسم",
    rating: 4.9,
    consultationCount: "۱,۴۲۰",
    isOnline: false,
    avatar:
      "https://images.unsplash.com/photo-1594824813689-51a71fc08c0c?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1594824813689-51a71fc08c0c?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "فردا، ۱۱:۳۰",
    consultationTypes: ["ویزیت تصویری"],
    bio: "تنظیم دقیق دوز انسولین و داروهای خوراکی قند خون به همراه برنامه تغذیه متناسب سالمند.",
    focusDiseases: [
      "دیابت",
      "دیابت سالمندان",
      "پایش قند خون",
      "تنظیم انسولین",
      "تیروئید",
    ],
  },
  {
    id: "doc-5",
    name: "دکتر نیلوفر احمدی",
    specialty: "روانپزشک سالمندی، درمان اضطراب و اختلال خواب",
    category: "psychiatry",
    categoryLabel: "روانپزشکی",
    councilCode: "ن-۶۳۷۱۸",
    hospital: "مرکز روانپزشکی رازی",
    rating: 4.8,
    consultationCount: "۹۴۰",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "امروز، ۲۰:۰۰",
    consultationTypes: ["ویزیت تصویری", "تلفنی"],
    bio: "درمان بی‌خوابی‌های شبانه، افسردگی ناشی از کهولت سن و بازگرداندن شادابی روحی.",
    focusDiseases: [
      "بی‌خوابی",
      "افسردگی",
      "اضطراب",
      "تغییرات خلقی",
      "آرامش خواب",
    ],
  },
  {
    id: "doc-6",
    name: "دکتر کامران شفیعی",
    specialty: "متخصص بیماری‌های داخلی و تداخل دارویی",
    category: "cardiology",
    categoryLabel: "قلب و عروق",
    councilCode: "ن-۴۱۸۲۰",
    hospital: "بیمارستان شهدای تجریش",
    rating: 4.7,
    consultationCount: "۱,۱۲۰",
    isOnline: false,
    avatar:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "دوشنبه، ۰۹:۰۰",
    consultationTypes: ["ویزیت تصویری", "تلفنی"],
    bio: "مدیریت همزمان چند داروی مختلف جهت پیشگیری از تداخل‌های دارویی خطرناک.",
    focusDiseases: [
      "تداخل دارویی",
      "تنظیم دوز دارو",
      "فشار خون مقاوم",
      "بیماری‌های داخلی",
    ],
  },
  {
    id: "doc-7",
    name: "دکتر پروانه حسینی",
    specialty: "متخصص روماتولوژی و درمان مفاصل کهنسالان",
    category: "geriatrics",
    categoryLabel: "طب سالمندی و مفاصل",
    councilCode: "ن-۷۹۴۳۱",
    hospital: "بیمارستان حضرت رسول اکرم (ص)",
    rating: 4.9,
    consultationCount: "۱,۹۵۰",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1594824813689-51a71fc08c0c?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1594824813689-51a71fc08c0c?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "امروز، ۱۹:۱۵",
    consultationTypes: ["ویزیت تصویری"],
    bio: "تسکین دردهای مفصلی کهنه، درمان رماتیسم، کنترل نقرس و کاهش التهاب مفاصل سالمندان.",
    focusDiseases: [
      "پوکی استخوان",
      "رماتیسم",
      "درد زانو",
      "نقرس",
      "سائیدگی مفصل",
    ],
  },
  {
    id: "doc-8",
    name: "دکتر فرهاد رستمی",
    specialty: "متخصص نورولوژی و کلینیک حافظه سالمندی",
    category: "neurology",
    categoryLabel: "مغز و اعصاب",
    councilCode: "ن-۳۳۸۱۴",
    hospital: "بیمارستان امام خمینی (ره)",
    rating: 4.8,
    consultationCount: "۱,۳۴۰",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "فردا، ۱۶:۰۰",
    consultationTypes: ["ویزیت تصویری", "تلفنی"],
    bio: "انجام تست‌های تشخیصی حافظه، درمان سردردهای دوران کهولت و کنترل لرزش دست.",
    focusDiseases: [
      "تست حافظه",
      "افت شناخت",
      "فراموشی سالمندان",
      "سردرد مزمن",
      "آلزایمر",
    ],
  },
  {
    id: "doc-9",
    name: "دکتر محمدرضا باقری",
    specialty: "متخصص جراحی ارتوپدی، تعویض مفصل و ستون فقرات",
    category: "orthopedics",
    categoryLabel: "ارتوپدی و سلامت مفاصل",
    councilCode: "ن-۵۲۳۰۱",
    hospital: "بیمارستان شفا یحیاییان",
    rating: 4.9,
    consultationCount: "۲,۴۵۰",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "امروز، ۱۸:۰۰",
    consultationTypes: ["ویزیت تصویری", "حضوری"],
    bio: "فوق‌تخصص تعویض مفصل زانو و لگن، درمان تنگی کانال نخاعی و پوکی استخوان پیشرفته در کهنسالان.",
    focusDiseases: [
      "آرتروز زانو",
      "پوکی استخوان",
      "کمردرد",
      "تعویض مفصل",
      "تنگی کانال نخاعی",
    ],
  },
  {
    id: "doc-10",
    name: "دکتر مسعود خسروی",
    specialty: "متخصص جراحی کلیه، مجاری ادراری و پروستات",
    category: "urology-nephrology",
    categoryLabel: "کلیه، مجاری ادراری و پروستات",
    councilCode: "ن-۶۷۸۴۰",
    hospital: "بیمارستان سینا تهران",
    rating: 4.8,
    consultationCount: "۱,۶۲۰",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "فردا، ۱۱:۰۰",
    consultationTypes: ["ویزیت تصویری", "تلفنی"],
    bio: "درمان غیرجراحی بزرگی خوش‌خیم پروستات (BPH)، پایش نارسایی کلیوی و رفع بی‌اختیاری ادراری سالمندان.",
    focusDiseases: [
      "پروستات",
      "بی‌اختیاری",
      "سنگ کلیه",
      "عفونت ادراری",
      "کراتینین بالا",
    ],
  },
  {
    id: "doc-11",
    name: "دکتر هما دانشور",
    specialty: "فوق‌تخصص چشم‌پزشکی و جراحی آب مروارید سالمندان",
    category: "ophthalmology-ent",
    categoryLabel: "چشم، گوش، حلق و شنوایی",
    councilCode: "ن-۸۱۴۹۲",
    hospital: "بیمارستان چشم‌پزشکی فارابی",
    rating: 4.9,
    consultationCount: "۱,۸۷۰",
    isOnline: false,
    avatar:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "امروز، ۲۱:۰۰",
    consultationTypes: ["ویزیت تصویری"],
    bio: "ارزیابی فشار چشم (گلوکوم)، تشخیص آب مروارید و مراقبت از لکه زرد شبکیه در دیابت کهنسالی.",
    focusDiseases: ["آب مروارید", "فشار چشم", "پیرچشمی", "ماکولا", "خشکی چشم"],
  },
];

const mockArticles = MOCK_ARTICLES;

const TRENDING_SEARCHES = [
  "دیابت سالمندان",
  "تست حافظه",
  "پوکی استخوان",
  "فشار خون",
  "تداخل دارویی",
  "آرتروز زانو",
];

const MOCK_SEARCH_CONDITIONS = [
  {
    id: "cond-1",
    name: "دیابت نوع ۲ و پایش قند خون",
    specialty: "دیابت و غدد",
    category: "endocrinology",
  },
  {
    id: "cond-2",
    name: "فشار خون مقاوم و گرفتگی عروق",
    specialty: "قلب و عروق سالمندان",
    category: "cardiology",
  },
  {
    id: "cond-3",
    name: "تست حافظه، آلزایمر و لرزش دست",
    specialty: "مغز، اعصاب و حافظه",
    category: "neurology",
  },
  {
    id: "cond-4",
    name: "پوکی استخوان و درد مفاصل زانو",
    specialty: "طب سالمندی و مفاصل",
    category: "geriatrics",
  },
  {
    id: "cond-5",
    name: "بی‌خوابی شبانه و اضطراب کهنسالی",
    specialty: "روانپزشکی و آرامش خواب",
    category: "psychiatry",
  },
  {
    id: "cond-6",
    name: "تنظیم دوز دارو و تداخلات دارویی",
    specialty: "قلب و عروق سالمندان",
    category: "cardiology",
  },
  {
    id: "cond-7",
    name: "آرتروز، دیسک کمر و خشکی مفاصل",
    specialty: "طب سالمندی و مفاصل",
    category: "geriatrics",
  },
  {
    id: "cond-8",
    name: "چربی خون، تپش قلب و تنگی نفس",
    specialty: "قلب و عروق سالمندان",
    category: "cardiology",
  },
  {
    id: "cond-9",
    name: "سرگیجه، لرزش دست و پارکینسون",
    specialty: "مغز، اعصاب و حافظه",
    category: "neurology",
  },
  {
    id: "cond-10",
    name: "زخم پای دیابتی و تنظیم انسولین",
    specialty: "دیابت و غدد",
    category: "endocrinology",
  },
];

export default function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSubcategoryQuery, setSelectedSubcategoryQuery] = useState("");
  const sliderRef = useRef(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Search states
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [doctorFilterQuery, setDoctorFilterQuery] = useState("");
  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);

  // Booking Modal State
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState("today");
  const [bookingTime, setBookingTime] = useState("17:00");
  const [bookingConsultType, setBookingConsultType] = useState("video");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Specialties dropdown in Navbar
  const [isSpecialtiesDropdownOpen, setIsSpecialtiesDropdownOpen] =
    useState(false);

  // Listen to URL query params (e.g. from Mega Menu ?cat=cardiology&sub=فشار+خون)
  useEffect(() => {
    const handleLocationChange = () => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      const catParam = params.get("cat");
      const subParam = params.get("sub");

      if (catParam) {
        setSelectedCategory(catParam);
      }
      if (subParam) {
        setSelectedSubcategoryQuery(subParam);
        setDoctorFilterQuery(subParam);
      }
    };

    handleLocationChange();
    window.addEventListener("popstate", handleLocationChange);
    return () => window.removeEventListener("popstate", handleLocationChange);
  }, []);

  // Global keyboard shortcut (⌘ K / Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchFocused(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Click outside to close global search dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filtered doctors: combines category selection AND in-line search query
  const filteredDoctors = DOCTORS.filter((doc) => {
    const matchesCategory =
      selectedCategory === "all" || doc.category === selectedCategory;
    const q = doctorFilterQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      doc.name.toLowerCase().includes(q) ||
      doc.specialty.toLowerCase().includes(q) ||
      (doc.focusDiseases &&
        doc.focusDiseases.some((d) => d.toLowerCase().includes(q))) ||
      doc.hospital.toLowerCase().includes(q) ||
      doc.categoryLabel.toLowerCase().includes(q) ||
      doc.bio.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  // Multi-entity search results for Global Search Bar
  const trimmedSearch = globalSearchQuery.trim().toLowerCase();
  const searchMatchingDoctors = trimmedSearch
    ? DOCTORS.filter(
        (doc) =>
          doc.name.toLowerCase().includes(trimmedSearch) ||
          doc.specialty.toLowerCase().includes(trimmedSearch) ||
          (doc.focusDiseases &&
            doc.focusDiseases.some((d) =>
              d.toLowerCase().includes(trimmedSearch),
            )) ||
          doc.categoryLabel.toLowerCase().includes(trimmedSearch) ||
          doc.hospital.toLowerCase().includes(trimmedSearch) ||
          doc.bio.toLowerCase().includes(trimmedSearch),
      )
    : [];

  const searchMatchingArticles = trimmedSearch
    ? mockArticles.filter(
        (art) =>
          art.title.toLowerCase().includes(trimmedSearch) ||
          art.excerpt.toLowerCase().includes(trimmedSearch) ||
          art.category.toLowerCase().includes(trimmedSearch) ||
          (art.tags &&
            art.tags.some((t) => t.toLowerCase().includes(trimmedSearch))),
      )
    : [];

  const searchMatchingCategories = trimmedSearch
    ? CATEGORIES.filter(
        (cat) =>
          cat.id !== "all" && cat.label.toLowerCase().includes(trimmedSearch),
      )
    : [];

  const searchMatchingConditions = trimmedSearch
    ? MOCK_SEARCH_CONDITIONS.filter(
        (cond) =>
          cond.name.toLowerCase().includes(trimmedSearch) ||
          cond.specialty.toLowerCase().includes(trimmedSearch),
      )
    : [];

  const hasSearchResults =
    searchMatchingDoctors.length > 0 ||
    searchMatchingArticles.length > 0 ||
    searchMatchingCategories.length > 0 ||
    searchMatchingConditions.length > 0;

  const handleGlobalSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (globalSearchQuery.trim()) {
      setDoctorFilterQuery(globalSearchQuery.trim());
      setIsSearchFocused(false);
      const el = document.getElementById("doctors");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleTrendingClick = (term) => {
    setGlobalSearchQuery(term);
    setIsSearchFocused(true);
    searchInputRef.current?.focus();
  };

  useEffect(() => {
    setCurrentSlideIndex(0);
    if (sliderRef.current) {
      sliderRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, [selectedCategory, doctorFilterQuery]);

  const handleSliderScroll = () => {
    if (!sliderRef.current) return;
    const cardWidth = 310;
    const scrollPos = Math.abs(sliderRef.current.scrollLeft);
    const newIndex = Math.min(
      Math.round(scrollPos / cardWidth),
      Math.max(0, filteredDoctors.length - 1),
    );
    setCurrentSlideIndex(newIndex);
  };

  const handleScrollSlider = (direction) => {
    if (!sliderRef.current) return;
    const cardWidth = 310;
    const scrollAmount = direction === "next" ? -cardWidth : cardWidth;
    sliderRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  const scrollToSlide = (index) => {
    if (!sliderRef.current) return;
    const cardWidth = 310;
    sliderRef.current.scrollTo({
      left: -index * cardWidth,
      behavior: "smooth",
    });
    setCurrentSlideIndex(index);
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    setBookingSuccess(true);
    setTimeout(() => {
      setSelectedDoctor(null);
      setBookingSuccess(false);
    }, 2000);
  };

  const selectCategoryFromNav = (catId) => {
    setSelectedCategory(catId);
    setIsSpecialtiesDropdownOpen(false);
    const docSection = document.getElementById("doctors");
    if (docSection) {
      docSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      dir="rtl"
      style={{
        fontFamily: "'rokh', 'Rokh', 'Rokh Pro', 'Vazirmatn', sans-serif",
      }}
      className="text-slate-900 font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* 3. HERO SECTION */}
      <section id="hero" className="py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Right Side - Copywriting */}
            <div className="lg:col-span-7 space-y-6">
              <div className="text-xs sm:text-sm font-bold text-teal-800 tracking-wide flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                <span>مراقبت تخصصی در کنار آرامش خانه</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-black text-slate-900 tracking-tight leading-[1.3]">
                ویزیت با پزشک متخصص؛ <br className="hidden sm:inline" />
                <span className="text-teal-800">بدون خروج از خانه</span> و بدون
                انتظار
              </h1>

              <p className="text-lg sm:text-xl text-slate-700 leading-relaxed font-normal max-w-xl">
                بدون نیاز به رفت وآمد یا صف مطب؛ تنها با وارد کردن شماره همراه،
                در چند دقیقه با بهترین پزشکان متخصص به صورت ویدیویی گفتگو کنید.
              </p>

              <div
                ref={searchContainerRef}
                className="relative w-full max-w-xl mx-auto my-4">
                {/* Search Bar Capsule Wrapper */}
                <div className="relative flex items-center h-12 w-full bg-white rounded-full border border-slate-200/90 px-3.5 shadow-sm transition-all duration-200">
                  {/* Right-side Icon (RTL) */}
                  <SearchIcon className="w-4 h-4 text-slate-400 shrink-0" />

                  {/* Completely Flat Input - No visible focus */}
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={globalSearchQuery}
                    onChange={(e) => {
                      setGlobalSearchQuery(e.target.value);
                      setIsSearchFocused(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleGlobalSearchSubmit(e);
                      }
                    }}
                    placeholder="جستجوی نام پزشک، تخصص، یا بیماری..."
                    className="w-full bg-transparent px-3 text-xs text-slate-800 placeholder:text-slate-400 border-none outline-none ring-0 ring-offset-0 focus:border-none focus:outline-none focus:ring-0 focus:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none [appearance:none]"
                    style={{
                      outline: "none",
                      boxShadow: "none",
                      border: "none",
                    }}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() =>
                      setTimeout(() => setIsSearchFocused(false), 200)
                    }
                  />

                  {/* Left-side Badges & Button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] text-slate-400 bg-slate-100 rounded border border-slate-200 dir-ltr font-sans">
                      ⌘K
                    </kbd>
                    <button
                      type="button"
                      onClick={handleGlobalSearchSubmit}
                      className="h-8 px-4 rounded-full bg-teal-800 hover:bg-teal-900 text-white text-xs font-medium transition-colors">
                      جستجو
                    </button>
                  </div>
                </div>

                {/* Soft Floating Dropdown for Search Results & Trending */}
                {isSearchFocused && (
                  <div className="absolute top-[calc(100%+8px)] inset-x-0 z-50 rounded-2xl bg-white p-4 shadow-[0_14px_35px_rgba(0,0,0,0.08)] border border-slate-100/90 max-h-[440px] overflow-y-auto">
                    {!globalSearchQuery.trim() ? (
                      <div className="space-y-4">
                        {/* 1. Trending Searches */}
                        <div>
                          <div className="text-[11px] font-semibold text-slate-400 mb-2.5">
                            جستجوهای پرطرفدار
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {[
                              "دیابت سالمندان",
                              "تست حافظه",
                              "پوکی استخوان",
                              "فشار خون",
                              "تداخل دارویی",
                            ].map((item) => (
                              <button
                                key={item}
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => handleTrendingClick(item)}
                                className="px-3 py-1.5 text-xs text-slate-600 bg-slate-50 hover:bg-teal-50 hover:text-teal-800 rounded-xl border border-slate-200/60 transition-colors cursor-pointer">
                                {item}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 2. Top Online Doctors Preview */}
                        <div className="pt-2 border-t border-slate-100">
                          <div className="text-[11px] font-semibold text-slate-400 mb-2 flex items-center justify-between">
                            <span>پزشکان آنلاین و آماده ویزیت</span>
                            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              آماده گفتگو
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {DOCTORS.slice(0, 2).map((doc) => (
                              <div
                                key={doc.id}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                  setSelectedDoctor(doc);
                                  setIsSearchFocused(false);
                                }}
                                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-teal-50/50 transition-colors cursor-pointer group border border-transparent hover:border-teal-100">
                                <div className="flex items-center gap-2.5">
                                  <div className="relative">
                                    <img
                                      src={doc.avatar || doc.avatarUrl}
                                      alt={doc.name}
                                      className="w-9 h-9 rounded-full object-cover border border-slate-100"
                                      onError={(e) => {
                                        e.target.src = `https://i.pravatar.cc/150?u=${doc.id}`;
                                      }}
                                    />
                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                                  </div>
                                  <div>
                                    <div className="text-xs font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                                      {doc.name}
                                    </div>
                                    <div className="text-[11px] text-slate-500 line-clamp-1">
                                      {doc.specialty}
                                    </div>
                                  </div>
                                </div>
                                <span className="text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 px-2.5 py-1 rounded-lg shrink-0 transition-colors">
                                  نوبت‌گیری
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 3. Popular Specialties */}
                        <div className="pt-2 border-t border-slate-100">
                          <div className="text-[11px] font-semibold text-slate-400 mb-2">
                            تخصص‌های پرمراجعه
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {CATEGORIES.filter((c) => c.id !== "all").map(
                              (cat) => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    setSelectedCategory(cat.id);
                                    setIsSearchFocused(false);
                                    const el =
                                      document.getElementById("doctors");
                                    if (el)
                                      el.scrollIntoView({ behavior: "smooth" });
                                  }}
                                  className="px-2.5 py-1 text-xs text-slate-600 bg-slate-50 hover:bg-teal-50 hover:text-teal-800 rounded-lg border border-slate-200/80 transition-colors cursor-pointer">
                                  {cat.label}
                                </button>
                              ),
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* 1. Matching Doctors (Fake Search Result) */}
                        {searchMatchingDoctors.length > 0 && (
                          <div>
                            <div className="text-[11px] font-semibold text-slate-400 mb-2 flex items-center justify-between">
                              <span>پزشکان متخصص</span>
                              <span className="text-[10px] text-teal-800 font-bold bg-teal-50 px-2 py-0.5 rounded-full">
                                {toPersianDigits(searchMatchingDoctors.length)} پزشک یافت شد
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              {searchMatchingDoctors.map((doc) => (
                                <div
                                  key={doc.id}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    setSelectedDoctor(doc);
                                    setIsSearchFocused(false);
                                  }}
                                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-teal-50/50 transition-colors cursor-pointer group border border-transparent hover:border-teal-100">
                                  <div className="flex items-center gap-3">
                                    <div className="relative">
                                      <img
                                        src={doc.avatar || doc.avatarUrl}
                                        alt={doc.name}
                                        className="w-10 h-10 rounded-full object-cover border border-slate-100"
                                        onError={(e) => {
                                          e.target.src = `https://i.pravatar.cc/150?u=${doc.id}`;
                                        }}
                                      />
                                      {doc.isOnline && (
                                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                                      )}
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                                          {doc.name}
                                        </span>
                                        <span className="flex items-center gap-0.5 text-[10px] text-amber-500 font-bold">
                                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                          {toPersianDigits(doc.rating)}
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-slate-500 line-clamp-1">
                                        {doc.specialty} • {doc.hospital}
                                      </div>
                                      {doc.focusDiseases &&
                                        doc.focusDiseases.length > 0 && (
                                          <div className="flex flex-wrap gap-1 mt-1">
                                            {doc.focusDiseases
                                              .slice(0, 3)
                                              .map((dis, idx) => (
                                                <span
                                                  key={idx}
                                                  className="text-[10px] bg-slate-100 group-hover:bg-teal-100/60 text-slate-600 group-hover:text-teal-900 px-1.5 py-0.5 rounded-md transition-colors">
                                                  {dis}
                                                </span>
                                              ))}
                                          </div>
                                        )}
                                    </div>
                                  </div>
                                  <span className="text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-xl shrink-0 transition-colors">
                                    ویزیت آنلاین
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 2. Matching Conditions & Symptoms */}
                        {searchMatchingConditions.length > 0 && (
                          <div className="pt-2 border-t border-slate-100">
                            <div className="text-[11px] font-semibold text-slate-400 mb-2">
                              بیماری‌ها و موضوعات درمانی
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {searchMatchingConditions.map((cond) => (
                                <button
                                  key={cond.id}
                                  type="button"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    setDoctorFilterQuery(cond.specialty);
                                    setIsSearchFocused(false);
                                    const el =
                                      document.getElementById("doctors");
                                    if (el)
                                      el.scrollIntoView({ behavior: "smooth" });
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-slate-50 hover:bg-teal-50 hover:text-teal-800 rounded-xl border border-slate-200/70 transition-colors cursor-pointer">
                                  <Activity className="w-3.5 h-3.5 text-teal-700" />
                                  <span className="font-medium">
                                    {cond.name}
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    ({cond.specialty})
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 3. Matching Articles */}
                        {searchMatchingArticles.length > 0 && (
                          <div className="pt-2 border-t border-slate-100">
                            <div className="text-[11px] font-semibold text-slate-400 mb-2 flex items-center justify-between">
                              <span>دانشنامه سلامت</span>
                              <span className="text-[10px] text-teal-800 font-bold">
                                {toPersianDigits(searchMatchingArticles.length)} مقاله
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              {searchMatchingArticles.map((art) => (
                                <a
                                  key={art.id}
                                  href="#articles"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => setIsSearchFocused(false)}
                                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors group">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                      <BookOpen className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-slate-800 group-hover:text-teal-800 transition-colors truncate">
                                        {art.title}
                                      </div>
                                      <div className="text-[10px] text-slate-400">
                                        {art.category} • {art.readTime}
                                      </div>
                                    </div>
                                  </div>
                                  <ChevronLeft className="w-4 h-4 text-slate-400 group-hover:text-teal-800 transition-colors shrink-0" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 4. Matching Specialties */}
                        {searchMatchingCategories.length > 0 && (
                          <div className="pt-2 border-t border-slate-100">
                            <div className="text-[11px] font-semibold text-slate-400 mb-2">
                              تخصص‌های مرتبط
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {searchMatchingCategories.map((cat) => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    setSelectedCategory(cat.id);
                                    setIsSearchFocused(false);
                                    const el =
                                      document.getElementById("doctors");
                                    if (el)
                                      el.scrollIntoView({ behavior: "smooth" });
                                  }}
                                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-teal-50 hover:text-teal-800 transition-colors text-slate-700 cursor-pointer">
                                  {cat.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 5. Empty State */}
                        {!hasSearchResults && (
                          <div className="text-center py-4">
                            <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                              <SearchIcon className="w-5 h-5" />
                            </div>
                            <p className="text-xs sm:text-sm text-slate-700 font-bold">
                              نتیجه مستقیمی برای «{globalSearchQuery}» یافت نشد.
                            </p>
                            <p className="text-[11px] text-slate-400 mt-1">
                              می‌توانید عبارات پرطرفدار زیر را جستجو کنید یا از
                              پزشکان پیشنهادی کمک بگیرید:
                            </p>
                            <div className="flex flex-wrap justify-center gap-1.5 mt-2.5">
                              {TRENDING_SEARCHES.map((chip) => (
                                <button
                                  key={chip}
                                  type="button"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => handleTrendingClick(chip)}
                                  className="px-2.5 py-1 text-[11px] text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer">
                                  {chip}
                                </button>
                              ))}
                            </div>

                            {/* Suggested Doctors as Fallback Fake Data */}
                            <div className="mt-4 pt-3 border-t border-slate-100 text-right">
                              <div className="text-[11px] font-semibold text-slate-400 mb-2 flex items-center justify-between">
                                <span>
                                  پزشکان برتر آنلاین برای مشاوره فوری:
                                </span>
                                <span className="text-[10px] text-emerald-600 font-bold">
                                  آماده ویزیت
                                </span>
                              </div>
                              <div className="space-y-1.5">
                                {DOCTORS.slice(0, 2).map((doc) => (
                                  <div
                                    key={doc.id}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                      setSelectedDoctor(doc);
                                      setIsSearchFocused(false);
                                    }}
                                    className="flex items-center justify-between p-2 rounded-xl hover:bg-teal-50/50 transition-colors cursor-pointer border border-slate-100/80 group">
                                    <div className="flex items-center gap-2.5">
                                      <img
                                        src={doc.avatar || doc.avatarUrl}
                                        alt={doc.name}
                                        className="w-8 h-8 rounded-full object-cover"
                                        onError={(e) => {
                                          e.target.src = `https://i.pravatar.cc/150?u=${doc.id}`;
                                        }}
                                      />
                                      <div>
                                        <div className="text-xs font-bold text-slate-800 group-hover:text-teal-800 transition-colors">
                                          {doc.name}
                                        </div>
                                        <div className="text-[10px] text-slate-500 line-clamp-1">
                                          {doc.specialty}
                                        </div>
                                      </div>
                                    </div>
                                    <span className="text-[11px] text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg font-medium group-hover:bg-teal-100 transition-colors">
                                      نوبت‌گیری
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-1">
                <a
                  href="/login"
                  className="group flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 shadow-lg shadow-emerald-900/20 hover:brightness-110 active:scale-[0.98] ring-2 ring-transparent hover:ring-emerald-500/30 transition-all duration-300 text-white text-sm font-semibold cursor-pointer">
                  <span>ورود به سامانه</span>
                  <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
                </a>

                <a
                  href="#doctors"
                  className="h-11 px-5 rounded-xl font-semibold text-sm text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 flex items-center justify-center gap-2 transition-colors shadow-2xs">
                  <Stethoscope className="w-4 h-4 text-teal-700" />
                  <span>مشاهده پزشکان متخصص</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-slate-700 font-semibold">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>پشتیبانی تلفنی ۲۴ ساعته</span>
                </span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>نسخه الکترونیک و بیمه</span>
                </span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>ورود ساده تنها با کد پیامکی</span>
                </span>
              </div>
            </div>

            {/* Left Side - Visual Asset & Glassmorphism */}
            <div className="lg:col-span-5">
              <div className="relative w-full max-w-[500px] aspect-[4/5] mx-auto">
                {/* Main Image */}
                <img
                  src="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&q=80&w=1000"
                  alt="مراقبت تخصصی و ویزیت آنلاین پزشک در کنار آرامش خانه"
                  className="w-full h-full object-cover rounded-3xl shadow-[0_25px_50px_-12px_rgba(4,47,46,0.15)]"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800";
                  }}
                />

                {/* Floating Card 1 (Top-Right Overlay - Doctor Status) */}
                <div className="absolute -right-3 sm:-right-6 top-8 sm:top-10 backdrop-blur-md bg-white/90 border border-white/60 shadow-xl rounded-2xl p-3.5 flex items-center gap-3 z-10 max-w-[280px]">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                      پزشک آنلاین آماده گفتگو
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1">
                      زمان انتظار: کمتر از ۵ دقیقه
                    </div>
                  </div>
                </div>

                {/* Floating Card 2 (Bottom-Left Overlay - Pill Reminder) */}
                <div className="absolute -left-3 sm:-left-6 bottom-8 sm:bottom-12 backdrop-blur-md bg-white/90 border border-white/60 shadow-xl rounded-2xl p-3.5 flex items-center gap-3 z-10 max-w-[280px]">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                    <Pill className="w-5 h-5 text-teal-700" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                      یادآور مصرف قرص قلب
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1">
                      ارسال پیامک صوتی به تلفن همراه
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. REFACTORED "OUR DOCTORS" SECTION - ZOCDOC STYLE & PRECISE HIERARCHY */}
      <section
        id="doctors"
        className="py-20 md:py-28 bg-[#f8f9f8] border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <div className="text-xs sm:text-sm font-bold text-teal-800 flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-teal-700" />
                <span>پزشکان متخصص همراه پناه</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                مشاوره با برترین متخصصان طب سالمندی
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                پزشکان مجرب با تجربه سال‌ها طبابت و پایش بیماران کهنسال، آماده
                ویزیت تصویری و تلفنی هستند.
              </p>
            </div>

            <Link
              to="/doctors"
              className="text-xs text-teal-800 hover:text-teal-900 font-bold bg-white hover:bg-teal-50 px-4 py-2 rounded-full border border-teal-200 shadow-2xs self-start sm:self-auto flex items-center gap-1.5 transition-colors">
              <span>مشاهده فهرست کامل و تفکیک تخصص‌ها</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Controls: Category Filter Tabs and In-Line Local Search */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
            {/* Filter Pills with Left/Right Edge Fade Masks */}
            <div className="relative flex-1 min-w-0">
              <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#f8f9f8] to-transparent z-10" />
              <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#f8f9f8] to-transparent z-10" />

              <div
                className="flex items-center gap-2 overflow-x-auto pb-1 px-1 scroll-smooth"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
                {CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setSelectedSubcategoryQuery("");
                        setDoctorFilterQuery("");
                      }}
                      className={`h-10 px-4 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border shrink-0 cursor-pointer ${
                        isActive
                          ? "bg-teal-700 text-white border-teal-700 shadow-xs"
                          : "bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50"
                      }`}>
                      <span>{cat.label}</span>
                      {isActive && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. In-Line Local Search Input */}
            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={doctorFilterQuery}
                onChange={(e) => {
                  setDoctorFilterQuery(e.target.value);
                  setSelectedSubcategoryQuery("");
                }}
                placeholder="جستجوی سریع پزشک یا تخصص..."
                className="w-full h-10 pr-9.5 pl-9 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700 transition-all shadow-2xs"
              />
              {doctorFilterQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setDoctorFilterQuery("");
                    setSelectedSubcategoryQuery("");
                  }}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md transition-colors cursor-pointer"
                  title="پاک کردن جستجو">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Subcategories Filter Chips (Shown when a specific category with subcategories is active) */}
          {selectedCategory !== "all" && (
            <div className="mb-6 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-wrap items-center gap-2 animate-in fade-in duration-200">
              <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5 ml-2">
                <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                <span>زیرشاخه‌های تخصصی:</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  setSelectedSubcategoryQuery("");
                  setDoctorFilterQuery("");
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                  !doctorFilterQuery && !selectedSubcategoryQuery
                    ? "bg-teal-50 text-teal-800 border-teal-200"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}>
                همه زیردسته‌ها
              </button>

              {DOCTOR_CATEGORIES.find(
                (c) => c.id === selectedCategory,
              )?.subcategories.map((sub) => {
                const queryText = sub.filterQuery || sub.title;
                const isSubActive =
                  doctorFilterQuery.toLowerCase() === queryText.toLowerCase() ||
                  selectedSubcategoryQuery.toLowerCase() ===
                    queryText.toLowerCase();

                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      if (isSubActive) {
                        setDoctorFilterQuery("");
                        setSelectedSubcategoryQuery("");
                      } else {
                        setDoctorFilterQuery(queryText);
                        setSelectedSubcategoryQuery(queryText);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                      isSubActive
                        ? "bg-teal-700 text-white border-teal-700 shadow-2xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-200 hover:bg-teal-50/50"
                    }`}>
                    <span>{sub.title}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                        isSubActive
                          ? "bg-white/20 text-white"
                          : "bg-white text-slate-500"
                      }`}>
                      {sub.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Slider Container with Floating Circular Navigation Buttons on Extreme Left and Right */}
          <div className="relative group">
            {filteredDoctors.length > 1 && (
              <>
                {/* Floating Right Arrow (Prev in RTL) */}
                <button
                  type="button"
                  onClick={() => handleScrollSlider("prev")}
                  className="absolute -right-3 md:-right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-white shadow-lg border border-slate-100 rounded-full flex items-center justify-center text-slate-700 hover:scale-105 transition-all focus-visible:ring-2 focus-visible:ring-teal-700 cursor-pointer"
                  aria-label="پزشک قبلی"
                  title="پزشک قبلی">
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Floating Left Arrow (Next in RTL) */}
                <button
                  type="button"
                  onClick={() => handleScrollSlider("next")}
                  className="absolute -left-3 md:-left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-white shadow-lg border border-slate-100 rounded-full flex items-center justify-center text-slate-700 hover:scale-105 transition-all focus-visible:ring-2 focus-visible:ring-teal-700 cursor-pointer"
                  aria-label="پزشک بعدی"
                  title="پزشک بعدی">
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Doctor Cards Carousel */}
            <div
              ref={sliderRef}
              onScroll={handleSliderScroll}
              className="flex gap-5 overflow-x-auto snap-x snap-mandatory py-4 px-1 scroll-smooth"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
              {filteredDoctors.length === 0 ? (
                <div className="w-full text-center py-12 bg-white rounded-2xl border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] px-4">
                  <p className="text-slate-800 font-bold text-sm sm:text-base">
                    پزشکی با این مشخصات یافت نشد.
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    عبارت جستجو یا دسته‌بندی انتخابی را تغییر دهید تا نتایج
                    بهتری دریافت کنید.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("all");
                      setDoctorFilterQuery("");
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-50 text-teal-800 hover:bg-teal-100 text-xs font-bold transition-colors cursor-pointer">
                    <span>نمایش همه پزشکان</span>
                  </button>
                </div>
              ) : (
                filteredDoctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="w-[285px] sm:w-[305px] shrink-0 snap-start">
                    <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300">
                      {/* Header: Avatar, Name, Specialty, Rating */}
                      <div className="flex items-start gap-3.5">
                        <div className="relative shrink-0">
                          <img
                            src={doctor.avatar}
                            alt={doctor.name}
                            className="w-13 h-13 rounded-full object-cover ring-2 ring-slate-100"
                            onError={(e) => {
                              e.target.src = `https://i.pravatar.cc/150?u=${doctor.id}`;
                            }}
                          />
                          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold text-slate-800 truncate">
                              {doctor.name}
                            </h3>
                            <div className="flex items-center gap-1 text-xs text-amber-500 font-medium">
                              <span>★</span>
                              <span className="text-slate-600 font-semibold">
                                {toPersianDigits(doctor.rating)}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                            {doctor.specialty}
                          </p>
                        </div>
                      </div>

                      {/* Next Available Slot */}
                      <div className="mt-4 flex items-center justify-between bg-emerald-50/60 border border-emerald-100/80 px-3.5 py-2 rounded-xl text-xs">
                        <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                          <ClockIcon className="w-3.5 h-3.5 text-emerald-600" />
                          نزدیکترین زمان:
                        </span>
                        <span
                          className="font-semibold text-emerald-800"
                          dir="ltr">
                          {doctor.nextAvailableSlot}
                        </span>
                      </div>

                      {/* Details & Visit Types */}
                      <div className="mt-3.5 space-y-2.5 border-t border-slate-100 pt-3 text-xs">
                        <div className="flex items-center justify-between text-slate-600">
                          <span className="truncate max-w-[160px] text-slate-700">
                            {doctor.hospital}
                          </span>
                          <span className="text-slate-500 font-medium">
                            {doctor.consultationCount}+ ویزیت
                          </span>
                        </div>

                        <div className="flex items-center gap-2 pt-0.5">
                          {doctor.consultationTypes.map((type) => (
                            <span
                              key={type}
                              className="px-2.5 py-1 rounded-md bg-white border border-slate-200/80 text-slate-600 text-[11px]">
                              {type}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Action Button */}
                      <a
                        href={`/doctors/${doctor.id}`}
                        className="mt-5 w-full h-10 rounded-xl bg-teal-800 hover:bg-teal-900 active:scale-[0.99] text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm">
                        <CalendarIcon className="w-3.5 h-3.5" />
                        دریافت نوبت و مشاهده پروفایل
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Visual Pagination Dots Below Cards */}
          {filteredDoctors.length > 1 && (
            <div className="flex flex-col items-center justify-center gap-2.5 pt-5">
              <div className="flex items-center gap-1.5">
                {filteredDoctors.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      currentSlideIndex === idx
                        ? "w-6 bg-teal-800"
                        : "w-2 bg-slate-300 hover:bg-slate-400"
                    }`}
                    aria-label={`اسلاید ${toPersianDigits(idx + 1)}`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* View All Doctors Button */}
          <div className="mt-8 text-center">
            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-teal-200/90 hover:bg-teal-50 text-teal-800 text-xs sm:text-sm font-black shadow-2xs hover:shadow-sm hover:border-teal-300 transition-all group">
              <span>مشاهده فهرست جامع تمام پزشکان، جستجو و تفکیک تخصص‌ها</span>
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. HEALTH BLOG / ARTICLES SECTION */}
      <section
        id="articles"
        className="py-20 md:py-24 bg-slate-50/50 border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <div className="text-xs sm:text-sm font-bold text-teal-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-teal-700" />
                <span>دانشنامه سلامت و سبک زندگی</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                آموزش‌های کاربردی برای سلامت سالمندان
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                تازه‌ترین مقالات تخصصی، راهنماهای پیشگیری و توصیه‌های تغذیه‌ای
                تایید شده توسط پزشکان متخصص طب سالمندی.
              </p>
            </div>

            <Link
              to="/articles"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-teal-800 hover:text-teal-900 transition-colors group cursor-pointer">
              <span>مشاهده همه مقالات</span>
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Articles Responsive Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockArticles.map((article) => (
              <Link
                key={article.id}
                to={`/articles/${article.id}`}
                className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all duration-300 overflow-hidden group flex flex-col cursor-pointer">
                {/* Image Wrapper */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  {/* Category Badge */}
                  <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-slate-700 text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-2xs">
                    {article.category}
                  </span>
                </div>

                {/* Content Padding */}
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    {/* Meta: Date and Read Time */}
                    <div className="flex items-center gap-2.5 text-[11px] text-slate-400 font-medium mb-2.5">
                      <span>{article.date}</span>
                      <span>•</span>
                      <span>{article.readTime}</span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-slate-800 line-clamp-2 leading-relaxed group-hover:text-teal-700 transition-colors">
                      {article.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-xs text-slate-500 line-clamp-2 leading-loose mt-2">
                      {article.excerpt}
                    </p>
                  </div>

                  {/* Footer / CTA with subtle separator */}
                  <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 group-hover:text-teal-900 transition-colors">
                      <span>مطالعه مقاله</span>
                      <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                    </span>
                    <span className="text-[11px] text-slate-400">
                      راهنمای بالینی
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Mobile View All Button */}
          <div className="mt-8 text-center sm:hidden">
            <Link
              to="/articles"
              className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs">
              <span>مشاهده همه مقالات سلامت</span>
              <ChevronLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. MINIMALIST FEATURE BLOCKS */}
      <section id="features" className="py-20 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs sm:text-sm font-bold text-teal-800">
              خدمات شفاف و متمرکز
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900">
              هر آنچه برای سلامت سالمند در منزل نیاز است
            </h2>
            <p className="text-sm sm:text-base text-slate-700 font-medium">
              بدون امکانات اضافی یا پیچیدگی‌های غیرضروری؛ سه خدمت کلیدی با
              بالاترین استاندارد کیفی
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#fcfcfb] rounded-2xl border border-slate-200/90 p-8 space-y-4 hover:border-slate-300 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <Video className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                ویزیت ویدیویی آسان
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                با یک لمس ساده و بدون نیاز به نصب هرگونه نرم‌افزار، با پزشک
                متخصص به صورت تصویری گفتگو کنید و شرح حال خود را مطرح نمایید.
              </p>
            </div>

            <div className="bg-[#fcfcfb] rounded-2xl border border-slate-200/90 p-8 space-y-4 hover:border-slate-300 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <Bell className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                یادآور داروی هوشمند
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                اعلام پیامکی و صوتی زمان مصرف قرص‌ها با زبان فارسی سلیس. در صورت
                عدم تایید مصرف، پیام اطلاع‌رسانی برای فرزندان ارسال می‌شود.
              </p>
            </div>

            <div className="bg-[#fcfcfb] rounded-2xl border border-slate-200/90 p-8 space-y-4 hover:border-slate-300 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                همراهی مداوم خانواده
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                فرزندان می‌توانند از راه دور روند مصرف منظم دارو و
                خلاصه‌نسخه‌های پزشک را با خیالی آسوده دنبال کرده و نوبت رزرو
                کنند.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SENIOR ACCESSIBILITY WHY-US */}
      <section
        id="why-us"
        className="py-20 bg-[#f8f9f8] border-t border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-8">
          <div className="space-y-3">
            <span className="text-xs sm:text-sm font-bold text-teal-800">
              استانداردهای طراحی سالمندمحور
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              چرا تجربه کار با پناه برای پدر و مادرها دلپذیر است؟
            </h2>
            <p className="text-sm sm:text-base text-slate-700 font-medium max-w-2xl mx-auto leading-relaxed">
              ما تمام پیچیدگی‌ها، دکمه‌های ریز و منوهای گیج‌کننده را حذف
              کرده‌ایم تا هر سالمندی بتواند با استقلال کامل از خدمات پزشکی در
              منزل بهره‌مند شود.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-right">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-2">
              <div className="font-bold text-slate-900 text-base">
                قلم رخ با کنتراست بالا
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                متن‌ها درشت و کاملاً خوانا هستند تا نیازی به عینک ذره‌بینی یا
                بزرگ‌نمایی صفحه نباشد.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-2">
              <div className="font-bold text-slate-900 text-base">
                ورود تک‌مرحله‌ای با پیامک
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                نیازی به به خاطر سپردن گذرواژه‌های انگلیسی یا نام کاربری پیچیده
                نیست.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-2">
              <div className="font-bold text-slate-900 text-base">
                پشتیبانی تلفنی مستقیم
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                کارشناسان صبور در هر مرحله می‌توانند سالمند و خانواده را تلفنی
                راهنمایی نمایند.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* DOCTOR CONSULTATION BOOKING MODAL */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-200 relative text-right shadow-xl">
            <button
              type="button"
              onClick={() => setSelectedDoctor(null)}
              className="absolute top-5 left-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold">
              <X className="w-4 h-4" />
            </button>

            {bookingSuccess ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="text-xl font-black text-slate-900">
                  نوبت مشاوره با موفقیت ثبت شد
                </h4>
                <p className="text-sm text-slate-700 font-medium">
                  پیامک حاوی لینک اتاق ویزیت آنلاین به زودی برای شما ارسال
                  می‌گردد.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-5">
                <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                  <img
                    src={selectedDoctor.avatar}
                    alt={selectedDoctor.name}
                    className="w-16 h-16 aspect-square object-cover rounded-full border-2 border-slate-200"
                  />
                  <div>
                    <span className="text-xs font-bold text-teal-800">
                      رزرو نوبت مشاوره
                    </span>
                    <h3 className="text-xl font-black text-slate-900">
                      {selectedDoctor.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 font-bold">
                      {selectedDoctor.specialty}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-2">
                      نوع مشاوره
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setBookingConsultType("video")}
                        className={`h-11 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-colors ${
                          bookingConsultType === "video"
                            ? "bg-teal-50 border-teal-600 text-teal-900"
                            : "bg-white border-slate-300 text-slate-800"
                        }`}>
                        <Video className="w-4 h-4" />
                        <span>ویزیت تصویری</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingConsultType("phone")}
                        className={`h-11 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-colors ${
                          bookingConsultType === "phone"
                            ? "bg-teal-50 border-teal-600 text-teal-900"
                            : "bg-white border-slate-300 text-slate-800"
                        }`}>
                        <PhoneCall className="w-4 h-4" />
                        <span>تماس تلفنی مستقیم</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-2">
                      روز و ساعت
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="h-11 px-3 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none">
                        <option value="today">امروز (عصر)</option>
                        <option value="tomorrow">فردا (صبح)</option>
                        <option value="monday">دوشنبه آینده</option>
                      </select>

                      <select
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="h-11 px-3 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none">
                        <option value="17:00">ساعت ۱۷:۰۰</option>
                        <option value="18:30">ساعت ۱۸:۳۰</option>
                        <option value="20:00">ساعت ۲۰:۰۰</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      شماره همراه بیمار یا فرزند
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      placeholder="0912..."
                      defaultValue="09123456789"
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 text-left text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-13 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-base transition-colors">
                  ثبت قطعی نوبت مشاوره
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
