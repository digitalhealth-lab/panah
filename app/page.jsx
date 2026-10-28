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
  MessageSquare,
  RotateCcw,
  AlertCircle,
  Building2,
  Award,
  Users,
  ThumbsUp,
  MessageSquareQuote,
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
    medicalCouncilCode: "ن-۸۴۹۱۲",
    experienceYears: 18,
    experienceText: "۱۸ سال سابقه طبابت تخصصی",
    hospital: "بیمارستان تخصصی قلب شهید رجایی",
    rating: 4.9,
    ratingCount: 384,
    consultationCount: "۲,۱۵۰",
    successfulConsultations: "+۲,۱۵۰",
    satisfactionRate: "۹۸٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۷۲۶۵۱",
    experienceYears: 15,
    experienceText: "۱۵ سال سابقه تخصصی",
    hospital: "مرکز تحقیقات مغز و اعصاب ایران",
    rating: 4.8,
    ratingCount: 290,
    consultationCount: "۱,۶۸۰",
    successfulConsultations: "+۱,۶۸۰",
    satisfactionRate: "۹۶٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۵۶۱۹۰",
    experienceYears: 21,
    experienceText: "۲۱ سال سابقه بالینی",
    hospital: "مرکز جامع توانبخشی سالمندان",
    rating: 4.9,
    ratingCount: 412,
    consultationCount: "۲,۸۴۰",
    successfulConsultations: "+۲,۸۴۰",
    satisfactionRate: "۹۹٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۹۱۰۳۴",
    experienceYears: 14,
    experienceText: "۱۴ سال سابقه تخصصی",
    hospital: "پژوهشگاه علوم غدد و متابولیسم",
    rating: 4.9,
    ratingCount: 220,
    consultationCount: "۱,۴۲۰",
    successfulConsultations: "+۱,۴۲۰",
    satisfactionRate: "۹۷٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۶۳۷۱۸",
    experienceYears: 12,
    experienceText: "۱۲ سال سابقه بالینی",
    hospital: "مرکز روانپزشکی رازی",
    rating: 4.8,
    ratingCount: 165,
    consultationCount: "۹۴۰",
    successfulConsultations: "+۹۴۰",
    satisfactionRate: "۹۵٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۴۱۸۲۰",
    experienceYears: 20,
    experienceText: "۲۰ سال سابقه طبابت",
    hospital: "بیمارستان شهدای تجریش",
    rating: 4.7,
    ratingCount: 198,
    consultationCount: "۱,۱۲۰",
    successfulConsultations: "+۱,۱۲۰",
    satisfactionRate: "۹۴٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۷۹۴۳۱",
    experienceYears: 16,
    experienceText: "۱۶ سال سابقه بالینی",
    hospital: "بیمارستان حضرت رسول اکرم (ص)",
    rating: 4.9,
    ratingCount: 310,
    consultationCount: "۱,۹۵۰",
    successfulConsultations: "+۱,۹۵۰",
    satisfactionRate: "۹۸٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۳۳۸۱۴",
    experienceYears: 17,
    experienceText: "۱۷ سال سابقه تخصصی",
    hospital: "بیمارستان امام خمینی (ره)",
    rating: 4.8,
    ratingCount: 245,
    consultationCount: "۱,۳۴۰",
    successfulConsultations: "+۱,۳۴۰",
    satisfactionRate: "۹۶٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۵۲۳۰۱",
    experienceYears: 22,
    experienceText: "۲۲ سال سابقه جراحی",
    hospital: "بیمارستان شفا یحیاییان",
    rating: 4.9,
    ratingCount: 420,
    consultationCount: "۲,۴۵۰",
    successfulConsultations: "+۲,۴۵۰",
    satisfactionRate: "۹۹٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۶۷۸۴۰",
    experienceYears: 19,
    experienceText: "۱۹ سال سابقه بالینی",
    hospital: "بیمارستان سینا تهران",
    rating: 4.8,
    ratingCount: 230,
    consultationCount: "۱,۶۲۰",
    successfulConsultations: "+۱,۶۲۰",
    satisfactionRate: "۹۶٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
    medicalCouncilCode: "ن-۸۱۴۹۲",
    experienceYears: 15,
    experienceText: "۱۵ سال سابقه تخصصی",
    hospital: "بیمارستان چشم‌پزشکی فارابی",
    rating: 4.9,
    ratingCount: 275,
    consultationCount: "۱,۸۷۰",
    successfulConsultations: "+۱,۸۷۰",
    satisfactionRate: "۹۸٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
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
  {
    id: "doc-12",
    name: "دکتر نگین طاهری",
    specialty: "متخصص داروسازی بالینی و تنظیم تداخلات دارویی سالمندان",
    category: "pharmacology",
    categoryLabel: "داروسازی بالینی",
    councilCode: "ن-۹۳۸۱۴",
    medicalCouncilCode: "ن-۹۳۸۱۴",
    experienceYears: 14,
    experienceText: "۱۴ سال سابقه داروسازی بالینی",
    hospital: "مرکز تحقیقات علوم دارویی و بیمارستان شریعتی",
    rating: 4.9,
    ratingCount: 280,
    consultationCount: "۱,۷۲۰",
    successfulConsultations: "+۱,۷۲۰",
    satisfactionRate: "۹۹٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1594824813689-51a71fc08c0c?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1594824813689-51a71fc08c0c?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "امروز، ۱۷:۳۰",
    consultationTypes: ["ویزیت تصویری", "تلفنی"],
    bio: "پایش و اصلاح تداخلات دارویی خطرناک، تعدیل دوز داروها بر اساس عملکرد کلیه و کبد سالمند، و ارتقای پایبندی به درمان.",
    focusDiseases: [
      "تداخل دارویی",
      "تنظیم دوز دارو",
      "پلی‌فارماسی (چنددارویی)",
      "داروهای کلیوی",
      "داروهای رقیق‌کننده خون",
    ],
  },
  {
    id: "doc-13",
    name: "دکتر بهاره صادقیان",
    specialty: "متخصص تغذیه بالینی و رژیم‌درمانی سالمندان",
    category: "nutrition",
    categoryLabel: "تغذیه و رژیم‌درمانی",
    councilCode: "ن-۷۴۱۱۰",
    medicalCouncilCode: "ن-۷۴۱۱۰",
    experienceYears: 13,
    experienceText: "۱۳ سال سابقه تغذیه بالینی",
    hospital: "مرکز تحقیقات تغذیه کشور",
    rating: 4.8,
    ratingCount: 190,
    consultationCount: "۱,۱۵۰",
    successfulConsultations: "+۱,۱۵۰",
    satisfactionRate: "۹۶٪",
    insuranceSupport: "پوشش بیمه پایه و تکمیلی",
    isOnline: true,
    avatar:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=400",
    avatarUrl:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=400",
    nextAvailableSlot: "امروز، ۱۶:۱۵",
    consultationTypes: ["ویزیت تصویری", "تلفنی"],
    bio: "تنظیم برنامه‌های غذایی متناسب با نارسایی کلیه، دیابت و فشار خون، پیشگیری از افت وزن و ضعف عضلانی دوران سالمندی.",
    focusDiseases: [
      "رژیم فشار خون",
      "رژیم دیابت",
      "تحلیل عضله (سارکوپنی)",
      "افت وزن سالمندی",
      "تغذیه در کهولت سن",
    ],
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
        fontFamily: "'IRANSansXFaNum', 'IRANSansX', 'Vazirmatn', sans-serif",
      }}
      className="text-slate-900 font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* 3. HERO SECTION */}
      <section id="hero" className="py-16 md:py-24 relative">
        {/* Subtle background ambient gradients */}
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-teal-50/60 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Right Side - Copywriting */}
            <div className="lg:col-span-7">
              <div className="w-full max-w-2xl mx-0 flex flex-col items-start space-y-6 sm:space-y-7">
                {/* Right-edge Aligned Research Pill Badge */}
                <div className="self-start bg-emerald-50 text-emerald-800 border border-emerald-200/80 font-medium px-4 py-1.5 rounded-full inline-flex items-center gap-2 text-sm shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  <span>
                    سامانه پزشکی از راه دور برای مشاوره و تبعیت دارویی سالمندان
                  </span>
                </div>

                <h1 className="w-full font-black text-3xl sm:text-4xl lg:text-[40px] xl:text-[44px] tracking-tight leading-[1.3] text-right">
                  <span className="block text-slate-900">
                    سامانه پزشکی از راه دور برای مشاوره
                  </span>
                  <span className="block text-emerald-700 mt-1 sm:mt-1.5">
                    و تبعیت دارویی سالمندان
                  </span>
                </h1>

                <p className="w-full text-right text-slate-600 text-lg md:text-xl leading-relaxed font-medium">
                  دسترسی به نسخه‌های دارویی، یادآوری زمان مصرف دارو و مشاوره از
                  راه دور با پزشک یا متخصصان، برای همراهی بهتر سالمندان در مسیر
                  درمان.
                </p>

                {/* Search Bar Capsule Wrapper - 56px height & Accessible styling */}
                <div ref={searchContainerRef} className="relative w-full">
                  {/* Search Bar Capsule Wrapper - 56px height & Accessible styling */}
                  <div className="relative flex items-center h-14 w-full bg-white rounded-xl border border-slate-300 px-4 shadow-xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all duration-200">
                    {/* Right-side Icon (RTL) */}
                    <SearchIcon className="w-5 h-5 text-slate-500 shrink-0" />

                    {/* Accessible Input - Legible 16px text */}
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
                      className="w-full bg-transparent px-3 text-base text-slate-800 placeholder:text-slate-400 border-none outline-none ring-0 ring-offset-0 focus:outline-none shadow-none"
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
                    <div className="flex items-center gap-2.5 shrink-0">
                      <kbd className="hidden sm:inline-block px-2 py-1 text-xs text-slate-500 bg-slate-100 rounded-md border border-slate-200 dir-ltr font-sans">
                        ⌘K
                      </kbd>
                      <button
                        type="button"
                        onClick={handleGlobalSearchSubmit}
                        className="h-10 px-5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors shadow-xs">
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
                                        el.scrollIntoView({
                                          behavior: "smooth",
                                        });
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
                                  {toPersianDigits(
                                    searchMatchingDoctors.length,
                                  )}{" "}
                                  پزشک یافت شد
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
                                        el.scrollIntoView({
                                          behavior: "smooth",
                                        });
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
                                  {toPersianDigits(
                                    searchMatchingArticles.length,
                                  )}{" "}
                                  مقاله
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
                                        el.scrollIntoView({
                                          behavior: "smooth",
                                        });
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
                                نتیجه مستقیمی برای «{globalSearchQuery}» یافت
                                نشد.
                              </p>
                              <p className="text-[11px] text-slate-400 mt-1">
                                می‌توانید عبارات پرطرفدار زیر را جستجو کنید یا
                                از پزشکان پیشنهادی کمک بگیرید:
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
                                  <span>پزشکان آنلاین و آماده مشاوره:</span>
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

                {/* Hero CTAs - Aligned to shared container width */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
                  <a
                    href="#doctors"
                    className="group flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md font-semibold px-5 py-3.5 rounded-xl text-base transition-colors active:scale-[0.98] cursor-pointer w-full">
                    <Stethoscope className="w-5 h-5 text-white shrink-0" />
                    <span>شروع مشاوره و مشاهده پزشکان</span>
                    <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1 shrink-0" />
                  </a>

                  <a
                    href="#teleconsultation"
                    className="flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-sm font-medium px-5 py-3.5 rounded-xl transition-all text-base w-full">
                    <BookOpen className="w-5 h-5 text-emerald-700 shrink-0" />
                    <span>راهنمای استفاده از سامانه</span>
                  </a>
                </div>

                {/* 3 Clean Bento-style Feature Cards (Light & Clean Aesthetic) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 w-full pt-1">
                  {/* Card 1: پرونده شواهدمحور */}
                  <div className="bg-slate-50/90 hover:bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 rounded-2xl p-4 flex flex-col justify-between">
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center shrink-0">
                        <Activity className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="text-slate-900 font-bold text-sm">
                        پرونده شواهدمحور
                      </h3>
                    </div>
                    <p className="text-slate-600 text-xs leading-relaxed font-medium">
                      دسترسی متمرکز پزشک و سالمند به نسخه‌ها و سوابق درمانی
                    </p>
                  </div>

                  {/* Card 2: پایش دارویی */}
                  <div className="bg-slate-50/90 hover:bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 rounded-2xl p-4 flex flex-col justify-between">
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                        <Bell className="w-5 h-5 text-emerald-600" />
                      </div>
                      <h3 className="text-slate-900 font-bold text-sm">
                        پایش دارویی
                      </h3>
                    </div>
                    <p className="text-slate-600 text-xs leading-relaxed font-medium">
                      یادآوری هوشمند زمان مصرف و ثبت سابقه پایبندی به درمان
                    </p>
                  </div>

                  {/* Card 3: ارتباط چندوجهی */}
                  <div className="bg-slate-50/90 hover:bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 rounded-2xl p-4 flex flex-col justify-between">
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
                        <Video className="w-5 h-5 text-sky-600" />
                      </div>
                      <h3 className="text-slate-900 font-bold text-sm">
                        ارتباط چندوجهی
                      </h3>
                    </div>
                    <p className="text-slate-600 text-xs leading-relaxed font-medium">
                      ویزیت تصویری مستقیم و مشاوره متنی ناهمزمان با متخصصان
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Left Side - Visual Asset & Glassmorphism */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full max-w-[460px] aspect-[4/5] mx-auto my-6 sm:my-8">
                {/* Image Container with clean medical visual tone & warm healthcare colors */}
                <div className="w-full h-full rounded-3xl overflow-hidden border border-slate-200/80 shadow-xl relative bg-white">
                  <img
                    src={`${import.meta.env.BASE_URL}landing.jpeg`}
                    alt="سامانه پزشکی از راه دور برای مشاوره و تبعیت دارویی سالمندان"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith('/landing.jpeg')) {
                        e.currentTarget.src = '/landing.jpeg';
                      }
                    }}
                  />
                </div>

                {/* Floating Card 1 (Top-Right - Doctor Status) */}
                <div className="absolute -top-4 -right-4 z-20 bg-white/95 backdrop-blur-md border border-white/90 shadow-xl rounded-2xl p-3.5 flex items-center gap-3 max-w-[270px]">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                      مشاوره با پزشکان
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">
                      ارتباط تصویری و متنی از راه دور
                    </div>
                  </div>
                </div>

                {/* Floating Card 2 (Bottom-Left - Pill Reminder) */}
                <div className="absolute -bottom-4 -left-4 z-20 bg-white/95 backdrop-blur-md border border-white/90 shadow-xl rounded-2xl p-3.5 flex items-center gap-3 max-w-[270px]">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center shrink-0">
                    <Pill className="w-5 h-5 text-teal-700" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                      یادآوری زمان مصرف دارو
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">
                      ثبت و ارتقای تبعیت دارویی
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
                <span>پزشکان و متخصصان فعال در حوزه سالمندی</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                لیست پزشکان و متخصصان
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                مشاوره تخصصی و ارزیابی بالینی از راه دور در حوزه‌های طب سالمندی،
                قلب و عروق، مغز و اعصاب، غدد و بیماری‌های مزمن.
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
                <div className="w-full text-center py-10 sm:py-14 bg-white rounded-3xl border border-slate-200/80 shadow-2xs px-4 max-w-md mx-auto my-4 space-y-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-100">
                    <AlertCircle className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-slate-900 font-black text-base sm:text-lg">
                      پزشکی با این مشخصات یافت نشد
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                      عبارت جستجو یا دسته‌بندی انتخابی را تغییر دهید تا نتایج
                      بهتری دریافت کنید.
                    </p>
                  </div>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory("all");
                        setDoctorFilterQuery("");
                        setSelectedSubcategoryQuery("");
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95">
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>نمایش همه پزشکان</span>
                    </button>
                  </div>
                </div>
              ) : (
                filteredDoctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="w-[320px] sm:w-[350px] shrink-0 snap-start">
                    <div className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white dark:bg-slate-50 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 min-h-[450px]">
                      {/* Top Clickable Section Routing to Doctor Profile */}
                      <Link
                        to={`/doctors/${doctor.id}`}
                        className="block focus:outline-none cursor-pointer flex-1"
                        title={`مشاهده پروفایل و اطلاعات کامل ${doctor.name}`}>
                        {/* 1. Unified Header Architecture (Avatar + Professional Identity) */}
                        <div className="flex items-start gap-4 p-5 pb-3">
                          {/* Avatar (Right in RTL) */}
                          <div className="relative shrink-0">
                            <img
                              src={doctor.avatar}
                              alt={doctor.name}
                              className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover shrink-0 ring-2 ring-emerald-100 shadow-sm"
                              onError={(e) => {
                                e.target.src = `https://i.pravatar.cc/150?u=${doctor.id}`;
                              }}
                            />
                            {doctor.isOnline && (
                              <span
                                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white flex items-center justify-center shadow-xs"
                                title="آنلاین هم‌اکنون">
                                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                              </span>
                            )}
                          </div>

                          {/* Doctor Details Column (Left of avatar in RTL) */}
                          <div className="flex-1 min-w-0 space-y-1">
                            {/* Row 1: Doctor Name + inline verified badge */}
                            <div className="flex items-center gap-1.5 min-w-0">
                              <h3 className="text-slate-900 font-bold text-base sm:text-lg truncate group-hover:text-emerald-700 transition-colors">
                                {doctor.name}
                              </h3>
                              <span
                                className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100/90 shrink-0"
                                title="پزشک تاییدشده سامانه سلامت پناه">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>تاییدشده</span>
                              </span>
                            </div>

                            {/* Row 2: Medical Specialty */}
                            <p className="text-xs sm:text-sm text-slate-600 font-medium line-clamp-1">
                              {doctor.specialty}
                            </p>

                            {/* Row 3 (Meta Line): Combine Rating & Council Code cleanly on a single line separated by a dot */}
                            <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5 flex-wrap">
                              <span className="text-amber-500 font-bold">★</span>
                              <span className="text-slate-900 font-bold">
                                {toPersianDigits(doctor.rating)}
                              </span>
                              <span>
                                ({toPersianDigits(doctor.ratingCount || 120)} نظر)
                              </span>
                              <span className="text-slate-300">•</span>
                              <span>
                                کد نظام: {toPersianDigits(String(doctor.medicalCouncilCode || doctor.councilCode || '۸۴۹۱۲').replace('ن-', ''))}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 2. Dedicated Clinical Metrics Box (Group Floating Stats) */}
                        <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3 mx-5 my-2 grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 text-center">
                          <div>
                            <div className="text-xs sm:text-sm font-black text-slate-900">
                              {toPersianDigits(
                                typeof doctor.experienceYears === 'number'
                                  ? `${doctor.experienceYears} سال`
                                  : (doctor.experienceYears || '۱۸ سال')
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              سابقه طبابت
                            </div>
                          </div>

                          <div>
                            <div className="text-xs sm:text-sm font-black text-slate-900">
                              {toPersianDigits(
                                doctor.successfulConsultations ||
                                (doctor.consultationCount ? `+${doctor.consultationCount}` : '+۲,۱۵۰')
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              ویزیت موفق
                            </div>
                          </div>

                          <div>
                            <div className="text-xs sm:text-sm font-black text-emerald-700">
                              {toPersianDigits(doctor.satisfactionRate || '۹۸٪')}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              رضایت بیماران
                            </div>
                          </div>
                        </div>

                        {/* 3. Hospital & Insurance Footprint */}
                        <div className="flex items-center justify-between px-5 py-1 text-xs">
                          <div className="text-slate-600 font-medium truncate max-w-[65%] flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{doctor.hospital}</span>
                          </div>
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-100/90 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0">
                            طرف قرارداد بیمه
                          </span>
                        </div>

                        {/* 4. Consultation Modes (Compact Chips) */}
                        <div className="flex items-center gap-2 px-5 py-1.5">
                          <span className="bg-sky-50 text-sky-700 text-[11px] font-medium px-2.5 py-1 rounded-lg flex items-center gap-1">
                            <Video className="w-3.5 h-3.5 shrink-0" />
                            <span>ویزیت تصویری</span>
                          </span>
                          <span className="bg-slate-100 text-slate-700 text-[11px] font-medium px-2.5 py-1 rounded-lg flex items-center gap-1">
                            <MessageSquareQuote className="w-3.5 h-3.5 shrink-0" />
                            <span>مشاوره متنی / صوتی</span>
                          </span>
                        </div>
                      </Link>

                      {/* 5. Appointment Slot & Action Button */}
                      <div className="p-5 pt-2 space-y-2.5">
                        {/* Nearest Available Slot widget */}
                        <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl p-3 flex items-center justify-between">
                          <div className="text-emerald-800 font-bold text-xs flex items-center gap-1.5">
                            <ClockIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span>نزدیکترین نوبت آزاد</span>
                          </div>
                          <div className="text-emerald-950 font-black text-sm">
                            {toPersianDigits(
                              doctor.nextAvailableSlot.includes("ساعت")
                                ? doctor.nextAvailableSlot
                                : doctor.nextAvailableSlot.replace("، ", "، ساعت ")
                            )}
                          </div>
                        </div>

                        {/* Full-width CTA button */}
                        <button
                          type="button"
                          onClick={() => setSelectedDoctor(doctor)}
                          className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]">
                          <CalendarIcon className="w-4 h-4" />
                          <span>دریافت نوبت ویزیت</span>
                        </button>
                      </div>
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
        id="education"
        className="py-20 md:py-24 bg-slate-50/50 border-b border-slate-200/70">
        <div id="articles" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <div className="text-xs sm:text-sm font-bold text-teal-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-teal-700" />
                <span>دانشنامه سلامت سالمندان</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                آموزشهای کاربردی
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                مجموعه راهنماهای آموزشی و بالینی مبتنی بر شواهد برای خودمدیریتی،
                رژیم درمانی و ارتقای سلامت سالمندان.
              </p>
            </div>

            <Link
              to="/articles"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-teal-800 hover:text-teal-900 transition-colors group cursor-pointer">
              <span>مشاهده همه آموزش‌ها</span>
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

      {/* 6. CORE SERVICES / CAPABILITIES GRID */}
      <section id="teleconsultation" className="py-20 md:py-24 bg-white">
        <div id="features" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs sm:text-sm font-bold text-teal-800">
              قابلیت‌های کلیدی سامانه پزشکی از راه دور
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight">
              دریافت مشاوره آنلاین با متخصصان و پزشکان فعال در حوزه سالمندی
            </h2>
            <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed">
              ارائه بستر یکپارچه تله‌مدیسین، پایش منظم دوزهای دارویی و آموزش‌های
              استاندارد بالینی با هدف ارتقای پایبندی به درمان.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Pillar 1: مشاوره ویدیویی */}
            <div className="group relative isolate overflow-hidden rounded-[36px_16px_32px_16px] bg-white/85 backdrop-blur-md border border-slate-200/60 hover:border-emerald-300/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 p-7 flex flex-col justify-between">
              {/* Ambient Background Glow */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-200/35 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-700 -z-10" />

              <div>
                {/* Organic Blob Icon Container */}
                <div className="rounded-[28px_14px_24px_16px] w-16 h-16 flex items-center justify-center shrink-0 bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-400/30 text-emerald-600 shadow-inner group-hover:rotate-6 group-hover:scale-105 transition-all duration-500">
                  <Video className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800 transition-colors mt-6 mb-3">
                  مشاوره ویدیویی
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed min-h-[72px]">
                  برقراری ارتباط تصویری مستقیم و امن با پزشکان و متخصصان جهت
                  ارزیابی بالینی علائم، بررسی وضعیت عمومی و ارائه توصیه‌های
                  درمانی از راه دور.
                </p>
              </div>
              <div>
                <span className="mt-6 inline-flex items-center text-xs font-semibold px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100/90">
                  ویزیت تصویری چهره‌به‌چهره
                </span>
              </div>
            </div>

            {/* Pillar 2: مشاوره متنی */}
            <div className="group relative isolate overflow-hidden rounded-[36px_16px_32px_16px] bg-white/85 backdrop-blur-md border border-slate-200/60 hover:border-emerald-300/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 p-7 flex flex-col justify-between">
              {/* Ambient Background Glow */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-200/35 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-700 -z-10" />

              <div>
                {/* Organic Blob Icon Container */}
                <div className="rounded-[28px_14px_24px_16px] w-16 h-16 flex items-center justify-center shrink-0 bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-400/30 text-emerald-600 shadow-inner group-hover:rotate-6 group-hover:scale-105 transition-all duration-500">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800 transition-colors mt-6 mb-3">
                  مشاوره متنی
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed min-h-[72px]">
                  امکان ارسال پیام‌های متنی، طرح پرسش‌های تشخیصی و دارویی، ارسال
                  مدارک پزشکی و دریافت پاسخ مکتوب و بالینی از متخصصان حوزه
                  سالمندی.
                </p>
              </div>
              <div>
                <span className="mt-6 inline-flex items-center text-xs font-semibold px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100/90">
                  پاسخگویی مکتوب و بالینی
                </span>
              </div>
            </div>

            {/* Pillar 3: یادآوری مصرف دارو */}
            <div className="group relative isolate overflow-hidden rounded-[36px_16px_32px_16px] bg-white/85 backdrop-blur-md border border-slate-200/60 hover:border-emerald-300/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 p-7 flex flex-col justify-between">
              {/* Ambient Background Glow */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-200/35 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-700 -z-10" />

              <div>
                {/* Organic Blob Icon Container */}
                <div className="rounded-[28px_14px_24px_16px] w-16 h-16 flex items-center justify-center shrink-0 bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-400/30 text-emerald-600 shadow-inner group-hover:rotate-6 group-hover:scale-105 transition-all duration-500">
                  <Bell className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800 transition-colors mt-6 mb-3">
                  یادآوری مصرف دارو
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed min-h-[72px]">
                  ثبت دقیق زمان‌بندی دوزهای دارویی، ارسال هشدارهای بموقع و پایش
                  تبعیت درمانی جهت جلوگیری از فراموشی یا مصرف نادرست داروها.
                </p>
              </div>
              <div>
                <span className="mt-6 inline-flex items-center text-xs font-semibold px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100/90">
                  ارتقای پایبندی درمانی
                </span>
              </div>
            </div>

            {/* Pillar 4: آموزش‌های کاربردی */}
            <div className="group relative isolate overflow-hidden rounded-[36px_16px_32px_16px] bg-white/85 backdrop-blur-md border border-slate-200/60 hover:border-emerald-300/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 p-7 flex flex-col justify-between">
              {/* Ambient Background Glow */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-200/35 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-700 -z-10" />

              <div>
                {/* Organic Blob Icon Container */}
                <div className="rounded-[28px_14px_24px_16px] w-16 h-16 flex items-center justify-center shrink-0 bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-400/30 text-emerald-600 shadow-inner group-hover:rotate-6 group-hover:scale-105 transition-all duration-500">
                  <BookOpen className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800 transition-colors mt-6 mb-3">
                  آموزش‌های کاربردی
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed min-h-[72px]">
                  دسترسی به آموزش‌های سلامت شواهد‌محور، راهنماهای خودمراقبتی،
                  پیشگیری از خطرات کهولت سن و توصیه‌های تخصصی تایید شده توسط
                  پزشکان.
                </p>
              </div>
              <div>
                <span className="mt-6 inline-flex items-center text-xs font-semibold px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100/90">
                  راهنماهای مبتنی بر شواهد
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. RESEARCH BENEFITS SECTION */}
      <section
        id="why-us"
        className="py-20 bg-[#f8f9f8] border-t border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs sm:text-sm font-bold text-teal-800">
              مزایای بالینی و مبتنی بر پژوهش
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              چرا استفاده از پناه برای سالمندان مفید است؟
            </h2>
            <p className="text-sm sm:text-base text-slate-700 font-medium max-w-2xl mx-auto leading-relaxed">
              ارزیابی‌های پژوهشی نشان می‌دهد که به‌کارگیری سامانه پزشکی از راه
              دور و پایش منظم دارویی، تاثیر قابل‌توجهی در بهبود نتایج درمانی و
              کیفیت زندگی سالمندان دارد.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-right">
            {[
              "حذف رفت‌وآمدهای غیرضروری برای دریافت خدمات مشاوره‌ای",
              "امکان ارتباط آنلاین با پزشکان و متخصصان",
              "دسترسی سالمند و پزشک به اطلاعات و نسخه‌های دارویی",
              "دسترسی به آموزش‌های سلامت مبتنی بر شواهد",
              "دریافت یادآور برای مصرف به‌موقع داروها",
              "دسترسی سالمند و پزشک به خلاصه پرونده پزشکی از طریق پنل اختصاصی",
            ].map((benefit, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5 text-teal-700" />
                </div>
                <p className="text-sm font-bold text-slate-800 leading-relaxed">
                  {benefit}
                </p>
              </div>
            ))}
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
                      شماره تلفن همراه بیمار (سالمند)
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
