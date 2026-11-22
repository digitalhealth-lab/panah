"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Stethoscope,
  Calendar,
  Clock,
  Video,
  Phone,
  MapPin,
  Star,
  ShieldCheck,
  CheckCircle2,
  ChevronLeft,
  HeartPulse,
  Heart,
  Share2,
  Bookmark,
  ThumbsUp,
  Award,
  GraduationCap,
  Building2,
  AlertCircle,
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  PhoneCall,
  User,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { ALL_DOCTORS } from "../../../src/data/doctorsData.js";
import { toPersianDigits } from "../../../src/utils/formatters";
import { AppointmentService, APPOINTMENTS_UPDATED_EVENT } from "../../../src/services/appointmentService";
import { api } from "../../../src/services/apiClient";
import { getSession } from "../../../src/utils/auth";
import { formatPersianDate, getPersianDateParts, parseISODate } from "../../../src/utils/jalaliDate";

// Comprehensive database of doctor profiles
const DOCTORS_DATABASE = {
  "doc-1": {
    id: "doc-1",
    name: "دکتر مریم رضایی",
    title: "فوق‌تخصص بیماری‌های قلب و عروق سالمندان",
    specialty: "قلب و عروق",
    subSpecialty: "فلوشیپ نارسایی قلب و اکوکاردیوگرافی پیشرفته کهنسالان",
    councilCode: "ن-۸۴۹۱۲",
    experienceYears: "۱۸ سال سابقه طبابت تخصصی",
    hospital: "بیمارستان تخصصی قلب شهید رجایی",
    rating: 4.9,
    ratingCount: 384,
    consultationCount: "۲,۱۵۰",
    satisfactionRate: "۹۸٪",
    isOnline: true,
    avatar:
      "/panah/doctors/woman1.png",
    bio: "دکتر مریم رضایی، فوق‌تخصص قلب و عروق با بیش از هجده سال سابقه فعالیت بالینی در بیمارستان‌های مرجع کشور، تمرکز ویژه‌ای بر درمان فشار خون‌های مقاوم به درمان در افراد کهنسال، پایش نارسایی قلبی و بهینه‌سازی دوز داروهای قلبی جهت پیشگیری از سرگیجه و افت فشار خون وضعیتی در سالمندان دارند. رویکرد درمانی ایشان مبتنی بر گفت‌وگوی صبورانه با بیمار و خانواده و تنظیم دقیق رژیم دارویی با کمترین عوارض جانبی است.",
    education: [
      "فوق‌تخصص بیماری‌های قلب و عروق از دانشگاه علوم پزشکی تهران",
      "بورد تخصصی بیماری‌های داخلی از دانشگاه علوم پزشکی شهید بهشتی",
      "دوره تکمیلی تله‌کاردیولوژی و مراقبت مداوم سالمندان از انجمن قلب اروپا (ESC)",
    ],
    clinics: [
      {
        name: "بیمارستان تخصصی قلب شهید رجایی",
        address: "تهران، خیابان ولیعصر (عج)، بالاتر از بزرگراه نیایش",
        days: "شنبه‌ها و سه‌شنبه‌ها (عصر)",
      },
      {
        name: "مرکز سلامت سالمندان پناه",
        address: "تهران، میدان ونک، خیابان ملاصدرا، پلاک ۳۴",
        days: "دوشنبه‌ها و چهارشنبه‌ها (صبح و عصر)",
      },
    ],
    focusDiseases: [
      "فشار خون مقاوم",
      "نارسایی قلبی",
      "آریتمی و تپش قلب",
      "گرفتگی عروق کرونر",
      "تنظیم داروهای ضد انعقاد",
      "تداخلات دارویی قلبی",
    ],
    pricing: {
      video: 350000,
      phone: 280000,
      in_person: 450000,
    },
    reviews: [
      {
        id: "rev-1",
        author: "رضا کریمی (فرزند بیمار ۸۱ ساله)",
        date: "۳ روز پیش",
        rating: 5,
        type: "مشاوره تصویری",
        condition: "فشار خون مقاوم",
        text: "مادرم فشار خونش با وجود مصرف سه قرص مختلف مدام نوسان شدید داشت و شب‌ها سرگیجه می‌گرفت. خانم دکتر رضایی با آرامش و حوصله تمام دفترچه و آزمایش‌ها را خط به خط بررسی کردند و زمان‌بندی مصرف داروها را تغییر دادند. اکنون بعد از یک هفته فشار مادرم کاملاً روی ۱۲.۵ تنظیم شده است. واقعاً سپاسگزارم.",
        helpfulCount: 24,
      },
      {
        id: "rev-2",
        author: "مهین‌تاج صبوری (۷۴ ساله)",
        date: "۱ هفته پیش",
        rating: 5,
        type: "تماس تلفنی",
        condition: "نارسایی قلبی",
        text: "بسیار پزشک دلسوز و متعهدی هستند. صدای گرم و راهنمایی‌های دقیق ایشان به من آرامش زیادی داد. مشاوره تلفنی بدون هیچ معطلی سر وقت انجام شد.",
        helpfulCount: 16,
      },
      {
        id: "rev-3",
        author: "محمدرضا اخوان",
        date: "۲ هفته پیش",
        rating: 5,
        type: "مشاوره حضوری",
        condition: "تنظیم داروهای ضد انعقاد",
        text: "پدرم بعد از عمل جراحی نیاز به پایش آزمایش INR داشتند. خانم دکتر با دقت تمام دوز وارفارین را مجدداً اصلاح فرمودند تا از هرگونه خونریزی جلوگیری شود.",
        helpfulCount: 11,
      },
      {
        id: "rev-4",
        author: "پروانه میرزایی",
        date: "۱ ماه پیش",
        rating: 4,
        type: "مشاوره تصویری",
        condition: "آریتمی و تپش قلب",
        text: "ارتباط تصویری با کیفیت بالا برقرار شد و دکتر تمام پرسش‌های ما را با صبر پاسخ دادند. نسخه الکترونیک بلافاصله در سامانه تامین اجتماعی ثبت شد.",
        helpfulCount: 9,
      },
    ],
  },
  "doc-2": {
    id: "doc-2",
    name: "دکتر علیرضا صادقی",
    title: "متخصص مغز و اعصاب، آلزایمر و سلامت حافظه",
    specialty: "مغز و اعصاب",
    subSpecialty: "فلوشیپ اختلالات حافظه، دمانس و بیماری‌های حرکتی کهنسالی",
    councilCode: "ن-۷۲۶۵۱",
    experienceYears: "۱۵ سال سابقه تخصصی",
    hospital: "مرکز تحقیقات مغز و اعصاب ایران",
    rating: 4.8,
    ratingCount: 290,
    consultationCount: "۱,۶۸۰",
    satisfactionRate: "۹۶٪",
    isOnline: true,
    avatar:
      "/panah/doctors/man1.png",
    bio: "دکتر علیرضا صادقی از برجسته‌ترین متخصصان نورولوژی در زمینه ارزیابی زودهنگام افت حافظه، پارکینسون و تغییرات رفتاری سالمندان هستند. ایشان روش‌های نوین توانبخشی شناختی و دارودرمانی محافظ اعصاب را جهت ارتقای کیفیت زندگی بیماران و خانواده‌های آنها به کار می‌گیرند.",
    education: [
      "تخصص بیماری‌های مغز و اعصاب (نورولوژی) از دانشگاه علوم پزشکی شهید بهشتی",
      "دوره پژوهشی پیشگیری از دمانس عروقی، دانشگاه زوریخ",
      "عضو هیئت علمی انجمن آلزایمر ایران",
    ],
    clinics: [
      {
        name: "کلینیک مغز و اعصاب بیمارستان سینا",
        address: "تهران، میدان حسن‌آباد، خیابان امام خمینی",
        days: "شنبه و دوشنبه (صبح)",
      },
      {
        name: "مرکز تخصصی پایش حافظه پناه",
        address: "تهران، خیابان شریعتی، بالاتر از پل رومی",
        days: "عصرها (با هماهنگی قبلی)",
      },
    ],
    focusDiseases: [
      "تست حافظه و غربالگری",
      "آلزایمر و دمانس",
      "پارکینسون و لرزش اندام‌ها",
      "سرگیجه و عدم تعادل",
      "اختلالات خواب در دمانس",
    ],
    pricing: {
      video: 340000,
      phone: 270000,
      in_person: 420000,
    },
    reviews: [
      {
        id: "rev-201",
        author: "سارا معتمدی",
        date: "۵ روز پیش",
        rating: 5,
        type: "مشاوره تصویری",
        condition: "تست حافظه و غربالگری",
        text: "دکتر صادقی با متانت تست‌های سنجش حافظه را به شکل آنلاین از پدرم گرفتند و برنامه دارویی و تمرینات خانگی بسیار خوبی ارائه دادند.",
        helpfulCount: 18,
      },
    ],
  },
  "doc-3": {
    id: "doc-3",
    name: "دکتر بهروز مرادی",
    title: "متخصص طب سالمندی و توانبخشی حرکتی مفاصل",
    specialty: "طب سالمندی و توانبخشی",
    subSpecialty: "مدیریت چنددارویی و پیشگیری از ناتوانی‌های حرکتی",
    councilCode: "ن-۵۶۱۹۰",
    experienceYears: "۲۱ سال سابقه بالینی",
    hospital: "مرکز جامع توانبخشی سالمندان",
    rating: 4.9,
    ratingCount: 412,
    consultationCount: "۲,۸۴۰",
    satisfactionRate: "۹۹٪",
    isOnline: true,
    avatar:
      "/panah/doctors/man2.png",
    bio: "دکتر بهروز مرادی با دو دهه تمرکز منحصربه‌فرد بر سلامت یکپارچه سالمندان، استاد ارزیابی همه‌جانبه بیمار مسن (CGA) هستند. تخصص ایشان در کنترل دردهای مزمن ستون فقرات و زانو و پیشگیری از زمین‌خوردن بیمار است.",
    education: [
      "تخصص طب فیزیکی، توانبخشی و طب سالمندی",
      "فلوشیپ بین‌المللی ارگونومی و تحرک در سنین بالا",
    ],
    clinics: [
      {
        name: "مرکز جامع توانبخشی و طب سالمندی",
        address: "تهران، خیابان کارگر شمالی، بالاتر از جلال آل احمد",
        days: "یکشنبه و سه‌شنبه (عصر)",
      },
    ],
    focusDiseases: [
      "پوکی استخوان",
      "آرتروز زانو و لگن",
      "کاهش تعادل و زمین‌خوردن",
      "تداخل دارویی مزمن",
      "بی‌اشتهایی و افت وزن سالمند",
    ],
    pricing: {
      video: 320000,
      phone: 260000,
      in_person: 400000,
    },
    reviews: [
      {
        id: "rev-301",
        author: "فرامرز زندیه",
        date: "۱ هفته پیش",
        rating: 5,
        type: "مشاوره تصویری",
        condition: "پوکی استخوان",
        text: "دلسوزترین پزشکی که دیدم. ایشان نه تنها دارو دادند بلکه نکات ایمن‌سازی فضای خانه برای راه رفتن مادرم را آموزش دادند.",
        helpfulCount: 22,
      },
    ],
  },
};

const EMPTY_DAY_SLOTS = { morning: [], afternoon: [] };

export default function DoctorProfilePage({ params }) {
  const router = useRouter();
  const routeParams = useParams();
  const doctorId = routeParams?.id || params?.id || "doc-1";

  const [liveDoctor, setLiveDoctor] = useState(null);

  useEffect(() => {
    api.get(`/doctors/${doctorId}`).then((res) => {
      if (res.success && res.doctor) {
        setLiveDoctor(res.doctor);
      }
    }).catch(() => {});
  }, [doctorId]);

  // Resolve doctor profile from DOCTORS_DATABASE or ALL_DOCTORS merged with live SQLite data
  const doctorProfile = useMemo(() => {
    let base = DOCTORS_DATABASE[doctorId];
    if (!base) {
      const found = ALL_DOCTORS.find((d) => d.id === doctorId);
      if (found) {
        base = {
          ...DOCTORS_DATABASE["doc-1"],
          ...found,
          reviews: DOCTORS_DATABASE["doc-1"].reviews,
          clinics: [
            {
              name: found.hospital,
              address: "تهران، کلینیک جامع تخصصی سالمندان پناه",
              days: "شنبه تا چهارشنبه",
            },
          ],
        };
      } else {
        base = DOCTORS_DATABASE["doc-1"];
      }
    }
    return liveDoctor ? { ...base, ...liveDoctor } : base;
  }, [doctorId, liveDoctor]);

  // Booking states
  const [selectedService, setSelectedService] = useState("video"); // 'video' | 'phone' | 'in_person'
  const [apiSlots, setApiSlots] = useState([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(true);
  const [slotsError, setSlotsError] = useState(null);
  const [selectedDateStr, setSelectedDateStr] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("");
  const [bookingErrorMessage, setBookingErrorMessage] = useState(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [activeReviewFilter, setActiveReviewFilter] = useState("all");
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [bookingConfirmationModal, setBookingConfirmationModal] = useState(false);
  const [patientPhoneNumber, setPatientPhoneNumber] = useState("09123456789");

  // Load real available slots from SQLite API
  const loadDoctorSlots = useCallback(async () => {
    setIsLoadingSlots(true);
    setSlotsError(null);
    try {
      const res = await api.get(`/doctors/${doctorId}/available-slots`);
      if (res.success && Array.isArray(res.slots)) {
        setApiSlots(res.slots);
      } else {
        setSlotsError(res.error || "خطا در دریافت زمان‌های آزاد پزشک.");
      }
    } catch (err) {
      setSlotsError("امکان برقراری ارتباط با سرور وجود ندارد.");
    } finally {
      setIsLoadingSlots(false);
    }
  }, [doctorId]);

  useEffect(() => {
    loadDoctorSlots();

    const handleUpdate = () => {
      loadDoctorSlots();
    };

    window.addEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);
    };
  }, [loadDoctorSlots]);

  // Group valid available slots by date
  const availableDays = useMemo(() => {
    const validSlots = apiSlots.filter(
      (s) =>
        s.status === "available" &&
        !s.isBooked &&
        !s.isBlocked &&
        (!s.visitType || s.visitType === selectedService || selectedService === "all")
    );

    const map = new Map();
    for (const s of validSlots) {
      if (!map.has(s.date)) {
        const parts = getPersianDateParts(parseISODate(s.date));
        map.set(s.date, {
          id: s.date,
          dateStr: s.date,
          dayName: parts.weekdayName,
          dateFormatted: formatPersianDate(s.date, "monthDay"),
          fullDate: formatPersianDate(s.date, "full"),
          availableSlots: 1,
          slots: [s],
        });
      } else {
        const entry = map.get(s.date);
        entry.availableSlots++;
        entry.slots.push(s);
      }
    }

    return Array.from(map.values()).sort((a, b) => a.dateStr.localeCompare(b.dateStr));
  }, [apiSlots, selectedService]);

  // Keep selectedDateStr in sync with available days
  useEffect(() => {
    if (availableDays.length > 0) {
      const exists = availableDays.some((d) => d.dateStr === selectedDateStr);
      if (!exists) {
        setSelectedDateStr(availableDays[0].dateStr);
      }
    } else {
      setSelectedDateStr((prev) => (prev !== "" ? "" : prev));
    }
  }, [availableDays, selectedDateStr]);

  // Selected Day object
  const currentSelectedDay = useMemo(() => {
    return availableDays.find((d) => d.dateStr === selectedDateStr) || null;
  }, [availableDays, selectedDateStr]);

  // Filter slots for currently selected day
  const currentDaySlots = useMemo(() => {
    if (!currentSelectedDay) return EMPTY_DAY_SLOTS;
    const slots = currentSelectedDay.slots || [];
    return {
      morning: slots.filter((s) => s.startTime < "13:00"),
      afternoon: slots.filter((s) => s.startTime >= "13:00"),
    };
  }, [currentSelectedDay]);

  // Keep selectedSlot in sync
  useEffect(() => {
    const allSlots = [...currentDaySlots.morning, ...currentDaySlots.afternoon];
    if (allSlots.length > 0) {
      const stillValid = allSlots.find((s) => s.id === selectedSlot?.id);
      if (!stillValid) {
        setSelectedSlot(allSlots[0]);
        setSelectedTimeSlot(toPersianDigits(allSlots[0].startTime));
      }
    } else {
      setSelectedSlot((prev) => (prev !== null ? null : prev));
      setSelectedTimeSlot((prev) => (prev !== "" ? "" : prev));
    }
  }, [currentDaySlots, selectedSlot]);

  // Format currency in Persian with Toman unit
  const formatToman = (amount) => {
    return toPersianDigits(Number(amount).toLocaleString("en-US"));
  };

  // Service details mapping
  const serviceDetails = {
    video: {
      title: "مشاوره تصویری آنلاین",
      icon: Video,
      duration: "۳۰ دقیقه",
      price: doctorProfile.pricing?.video || 350000,
      description:
        "ارتباط امن ویدیویی بدون نیاز به نصب نرم‌افزار، مناسب بررسی دقیق وضعیت چهره، تکلم و داروهای سالمند.",
      badge: "محبوب‌ترین انتخاب خانواده‌ها",
      badgeColor: "text-teal-700 bg-teal-50 border-teal-200",
    },
    phone: {
      title: "تماس تلفنی مستقیم",
      icon: Phone,
      duration: "۲۰ دقیقه",
      price: doctorProfile.pricing?.phone || 280000,
      description:
        "پزشک در زمان مشخص مستقیماً با تلفن همراه یا ثابت شما تماس می‌گیرد. مناسب بررسی آزمایش و پیگیری.",
      badge: "آسان‌ترین برای سالمند",
      badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
    in_person: {
      title: "مشاوره حضوری در مطب",
      icon: Building2,
      duration: "۴۵ دقیقه",
      price: doctorProfile.pricing?.in_person || 450000,
      description:
        "مراجعه حضوری به کلینیک تخصصی با نوبت مشخص و بدون معطلی در سالن انتظار جهت معاینه فیزیکی کامل.",
      badge: "معاینه دقیق بالینی",
      badgeColor: "text-sky-700 bg-sky-50 border-sky-200",
    },
  };

  // Filtered reviews
  const filteredReviews = useMemo(() => {
    if (activeReviewFilter === "all") return doctorProfile.reviews;
    return doctorProfile.reviews.filter(
      (r) => r.condition === activeReviewFilter,
    );
  }, [doctorProfile.reviews, activeReviewFilter]);

  // Handle final checkout / booking trigger
  const handleProceedBooking = () => {
    if (!selectedSlot) {
      setBookingErrorMessage("لطفاً یک ساعت مشاوره معتبر را انتخاب نمایید.");
      return;
    }
    setIsSubmittingBooking(true);
    setBookingErrorMessage(null);

    try {
      const session = getSession();
      const patientName = session?.name || "حاج احمد رضایی";
      const patientPhone = session?.phone || patientPhoneNumber || "09123456789";

      const result = AppointmentService.createAppointment({
        doctorId: doctorProfile.id || "doc-001",
        patientId: session?.role === "patient" ? "pt-current" : "pt-guest",
        patientName,
        patientAge: 74,
        patientPhone,
        date: selectedSlot.date,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        type: selectedService,
        typeTitle: serviceDetails[selectedService]?.title || "مشاوره تخصصی",
        price: serviceDetails[selectedService]?.price || 350000,
        reason: "بررسی فشار خون و تنظیم دوره‌ای داروهای قلبی سالمند",
        meetLink: `https://meet.jit.si/Panah-Doctor-${doctorProfile.id || "doc-001"}`,
        status: "confirmed",
      });

      if (!result.success) {
        setBookingErrorMessage(result.error || "خطا در ثبت نوبت. لطفاً دوباره تلاش نمایید.");
        setIsSubmittingBooking(false);
        return;
      }

      loadDoctorSlots();
      setIsSubmittingBooking(false);
      setBookingConfirmationModal(true);
    } catch (err) {
      setBookingErrorMessage(err?.message || "خطای غیرمنتظره در ثبت نوبت.");
      setIsSubmittingBooking(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="text-slate-900 font-sans selection:bg-teal-100 selection:text-teal-900"
      style={{
        fontFamily: "'IRANSansXFaNum', 'IRANSansX', 'Vazirmatn', sans-serif",
      }}>
      {/* 1. BREADCRUMB & CONTEXTUAL ACTIONS STRIP */}
      <div className="bg-white border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-teal-800 transition-colors p-1.5 rounded-lg hover:bg-slate-100">
              <ChevronLeft className="w-4 h-4 rotate-180" />
              <span>بازگشت به لیست پزشکان</span>
            </button>

            <span className="text-slate-300 hidden sm:inline">/</span>

            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-medium">
              <a
                href="/#doctors"
                className="hover:text-teal-800 transition-colors">
                متخصصان {doctorProfile.specialty}
              </a>
              <span>/</span>
              <span className="text-slate-900 font-bold">
                {doctorProfile.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsBookmarked(!isBookmarked)}
              aria-label="نشان کردن پزشک"
              className={`p-2 rounded-xl border transition-all ${
                isBookmarked
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}>
              <Bookmark
                className={`w-4 h-4 ${isBookmarked ? "fill-rose-600" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: doctorProfile.name,
                    url: window.location.href,
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert("لینک صفحه پزشک کپی شد.");
                }
              }}
              aria-label="اشتراک‌گذاری پروفایل"
              className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. MAIN 2-COLUMN VIEWPORT CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-16">
        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* ======================================================== */}
          {/* RIGHT COLUMN: DOCTOR INFO, ABOUT, SERVICES, REVIEWS    */}
          {/* ======================================================== */}
          <div className="flex-1 min-w-0 space-y-6 w-full">
            {/* CARD 1: DOCTOR HEADER & CREDENTIALS */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm relative overflow-hidden">
              {/* Background gentle ambient gradient */}
              <div className="absolute top-0 right-0 left-0 h-28 bg-gradient-to-l from-teal-50/80 via-emerald-50/30 to-transparent pointer-events-none" />

              <div className="relative flex flex-col sm:flex-row items-start gap-6">
                {/* Doctor Avatar with Live Status */}
                <div className="relative shrink-0 mx-auto sm:mx-0">
                  <img
                    src={doctorProfile.avatar}
                    alt={doctorProfile.name}
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-2 border-white shadow-md"
                  />
                  {doctorProfile.isOnline ? (
                    <div className="absolute -bottom-2 -left-2 bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-sm border border-white">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                      <span>آنلاین</span>
                    </div>
                  ) : (
                    <div className="absolute -bottom-2 -left-2 bg-slate-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-white">
                      آماده نوبت‌دهی
                    </div>
                  )}
                </div>

                {/* Identity, Title & Ratings */}
                <div className="flex-1 text-center sm:text-right space-y-2.5">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {doctorProfile.name}
                    </h1>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                      <span>پزشک تایید شده پناه</span>
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-bold text-teal-800">
                    {doctorProfile.title}
                  </p>

                  <p className="text-xs sm:text-sm text-slate-500 font-medium">
                    {doctorProfile.subSpecialty}
                  </p>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-5 pt-2 text-xs sm:text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      <Award className="w-4 h-4 text-amber-500" />
                      <span>کد نظام پزشکی:</span>
                      <span className="font-mono text-slate-900 font-bold">
                        {doctorProfile.councilCode}
                      </span>
                    </span>

                    <span className="text-slate-300">·</span>

                    <span className="font-medium text-slate-700">
                      {doctorProfile.experienceYears}
                    </span>
                  </div>
                </div>
              </div>

              {/* Statistics & Trust Bar */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-100 text-center">
                <div className="p-3 rounded-2xl bg-[#fcfcfb] border border-slate-100">
                  <div className="flex items-center justify-center gap-1 text-amber-500 mb-0.5">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span className="text-lg sm:text-xl font-black font-sans! text-slate-900">
                      {toPersianDigits(doctorProfile.rating)}
                    </span>
                  </div>
                  <span className="text-[11px] sm:text-xs text-slate-500 font-medium">
                    از {toPersianDigits(doctorProfile.ratingCount)} نظر بیماران
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-[#fcfcfb] border border-slate-100">
                  <div className="text-lg sm:text-xl font-black text-teal-800 mb-0.5">
                    {doctorProfile.consultationCount}+
                  </div>
                  <span className="text-[11px] sm:text-xs text-slate-500 font-medium">
                    مشاوره آنلاین موفق سالمند
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-[#fcfcfb] border border-slate-100">
                  <div className="text-lg sm:text-xl font-black text-emerald-600 mb-0.5">
                    {doctorProfile.satisfactionRate}
                  </div>
                  <span className="text-[11px] sm:text-xs text-slate-500 font-medium">
                    رضایت کامل بیماران و خانواده
                  </span>
                </div>
              </div>

              {/* Focus Conditions / High Prevalence Tags */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <div className="text-xs font-bold text-slate-800 mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                  <span>بیماری‌ها و موارد ارجاعی پرمراجعه:</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {doctorProfile.focusDiseases.map((disease) => (
                    <span
                      key={disease}
                      className="px-3 py-1 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-teal-50 hover:text-teal-900 rounded-xl border border-slate-200/80 transition-colors">
                      {disease}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* CARD 2: ABOUT, EDUCATION & AFFILIATED CENTERS */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
              <div>
                <h2 className="text-lg font-black text-slate-900 mb-3 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-teal-700" />
                  <span>درباره پزشک و رویکرد بالینی</span>
                </h2>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal text-justify">
                  {doctorProfile.bio}
                </p>
              </div>

              {/* Education & Certificates */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-teal-700" />
                  <span>سوابق علمی و تحصیلی</span>
                </h3>
                <ul className="space-y-2">
                  {doctorProfile.education.map((edu, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{edu}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Affiliated Clinics & Locations */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-teal-700" />
                  <span>مراکز درمانی و مطب‌های طرف قرارداد</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {doctorProfile.clinics.map((clinic, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-1.5">
                      <div className="font-bold text-slate-900 text-sm">
                        {clinic.name}
                      </div>
                      <div className="flex items-start gap-1.5 text-xs text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span>{clinic.address}</span>
                      </div>
                      <div className="text-[11px] font-medium text-teal-800 pt-1">
                        زمان‌های حضور: {clinic.days}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CARD 3: SERVICES BREAKDOWN & INSTRUCTIONS */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-black text-slate-900 mb-1">
                  شیوه ارائه خدمات پزشکی و مشاوره
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  شفافیت کامل در مراحل انجام مشاوره برای راحتی و عدم سردرگمی
                  سالمند و خانواده
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                {/* 1. Video Visit */}
                <div className="p-5 rounded-2xl border border-teal-200/80 bg-teal-50/30 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center">
                      <Video className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-slate-900 text-base">
                      مشاوره ویدیویی
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      اتصال مستقیم تصویری از طریق لینک پیامک‌شده روی تلفن همراه
                      یا تبلت.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-teal-100 text-[11px] text-teal-900 font-semibold space-y-1">
                    <div>مدت جلسه: ۳۰ دقیقه</div>
                    <div>نیاز به نصب برنامه: ندارد</div>
                  </div>
                </div>

                {/* 2. Phone Call */}
                <div className="p-5 rounded-2xl border border-emerald-200/80 bg-emerald-50/30 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-slate-900 text-base">
                      تماس تلفنی مستقیم
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      پزشک راس ساعت انتخابی با شماره ثبت‌شده تماس می‌گیرد؛ مناسب
                      سالمندانی که با اینترنت کار نمی‌کنند.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-emerald-100 text-[11px] text-emerald-900 font-semibold space-y-1">
                    <div>مدت جلسه: ۲۰ دقیقه</div>
                    <div>امکان ارسال پیامکی نسخه: دارد</div>
                  </div>
                </div>

                {/* 3. In-Person */}
                <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-slate-900 text-base">
                      مشاوره حضوری مطب
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      نوبت قطعی در درمانگاه جهت انجام معاینات فیزیکی بدون نیاز
                      به صف و انتظار طولانی.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200 text-[11px] text-slate-800 font-semibold space-y-1">
                    <div>مدت جلسه: ۴۵ دقیقه</div>
                    <div>پذیرش با مدارک هویتی و آزمایش‌ها</div>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD 4: REVIEWS & PATIENT TESTIMONIALS */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900 mb-1">
                    نظرات بیماران و همراهان
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    بررسی‌های ثبت‌شده توسط بیماران تایید شده پس از انجام مشاوره
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3.5 py-1.5 rounded-2xl self-start sm:self-auto">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  <span className="font-black text-slate-900 text-sm">
                    {toPersianDigits(doctorProfile.rating)}
                  </span>
                  <span className="text-xs text-slate-600 font-medium">
                    از ۵ (تعداد {toPersianDigits(doctorProfile.ratingCount)})
                  </span>
                </div>
              </div>

              {/* Detailed Metrics Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                <div className="space-y-1 text-center sm:text-right">
                  <div className="text-xs text-slate-600 font-medium">
                    برخورد و شکیبایی پزشک
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="w-[98%] h-full bg-emerald-500 rounded-full" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 font-mono">
                      ۹۸٪
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-center sm:text-right">
                  <div className="text-xs text-slate-600 font-medium">
                    دقت در بررسی داروها
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="w-[96%] h-full bg-teal-500 rounded-full" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 font-mono">
                      ۹۶٪
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-center sm:text-right">
                  <div className="text-xs text-slate-600 font-medium">
                    نظم در شروع مشاوره
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="w-[94%] h-full bg-teal-600 rounded-full" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 font-mono">
                      ۹۴٪
                    </span>
                  </div>
                </div>
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveReviewFilter("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeReviewFilter === "all"
                      ? "bg-teal-800 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}>
                  همه نظرات ({toPersianDigits(doctorProfile.reviews.length)})
                </button>

                {doctorProfile.focusDiseases.slice(0, 4).map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setActiveReviewFilter(cond)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      activeReviewFilter === cond
                        ? "bg-teal-800 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}>
                    {cond}
                  </button>
                ))}
              </div>

              {/* Review Cards List */}
              <div className="space-y-4 pt-2">
                {filteredReviews.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-500 font-medium">
                    نظری برای این دسته‌بندی یافت نشد.
                  </div>
                ) : (
                  filteredReviews.map((review) => (
                    <div
                      key={review.id}
                      className="p-5 rounded-2xl bg-white border border-slate-100 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
                            <User className="w-4 h-4 text-slate-500" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-sm">
                              {review.author}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {review.type} · {review.date}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-amber-500">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-3.5 h-3.5 fill-amber-400"
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {review.text}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-50 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1 text-teal-800 font-semibold bg-teal-50 px-2 py-0.5 rounded-md">
                          مورد مراجعه: {review.condition}
                        </span>

                        <span className="flex items-center gap-1 text-slate-400">
                          <ThumbsUp className="w-3 h-3" />
                          <span>
                            {toPersianDigits(review.helpfulCount)} نفر این نظر را مفید دانستند
                          </span>
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* LEFT COLUMN: STICKY FLOATING BOOKING CARD & PERSISTENT CTA */}
          {/* ======================================================== */}
          <div className="w-full lg:w-[380px] shrink-0 lg:sticky lg:top-24 max-h-[calc(100vh-120px)] flex flex-col">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg flex flex-col h-full max-h-[calc(100vh-120px)] overflow-hidden">
              {/* SECTION A: SCROLLABLE UPPER BODY */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 pb-2 pr-4 sm:pr-5 space-y-4 no-scrollbar">
                {/* Widget Header */}
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      رزرو نوبت مشاوره
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      انتخاب زمان و شیوه مشاوره
                    </p>
                  </div>

                  <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>

                {/* 1. CONSULTATION TYPE SELECTOR (3 TABS) */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    نوع مشاوره مورد نظر:
                  </label>
                  <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setSelectedService("video")}
                      className={`py-2 px-1 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
                        selectedService === "video"
                          ? "bg-white text-teal-800 shadow-xs border border-slate-200/60"
                          : "text-slate-600 hover:text-slate-900"
                      }`}>
                      <Video className="w-4 h-4" />
                      <span>تصویری</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedService("phone")}
                      className={`py-2 px-1 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
                        selectedService === "phone"
                          ? "bg-white text-teal-800 shadow-xs border border-slate-200/60"
                          : "text-slate-600 hover:text-slate-900"
                      }`}>
                      <Phone className="w-4 h-4" />
                      <span>تلفنی</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedService("in_person")}
                      className={`py-2 px-1 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
                        selectedService === "in_person"
                          ? "bg-white text-teal-800 shadow-xs border border-slate-200/60"
                          : "text-slate-600 hover:text-slate-900"
                      }`}>
                      <Building2 className="w-4 h-4" />
                      <span>حضوری</span>
                    </button>
                  </div>

                  {/* Selected Service Badge & Duration */}
                  <div className="pt-1 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">
                      {serviceDetails[selectedService].title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 font-medium text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        مدت: {serviceDetails[selectedService].duration}
                      </span>
                    </span>
                  </div>
                </div>

                {/* 2. HORIZONTAL PERSIAN DATE PICKER */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>انتخاب روز مشاوره:</span>
                    <span className="text-[11px] text-teal-700 font-semibold">
                      {currentSelectedDay?.fullDate || "لطفاً یک روز را انتخاب کنید"}
                    </span>
                  </div>

                  {isLoadingSlots ? (
                    <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
                      <span>در حال دریافت زمان‌های آزاد پزشک از سرور...</span>
                    </div>
                  ) : slotsError ? (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between">
                      <span>{slotsError}</span>
                      <button
                        type="button"
                        onClick={loadDoctorSlots}
                        className="flex items-center gap-1 text-[11px] font-bold text-rose-900 underline cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        تلاش مجدد
                      </button>
                    </div>
                  ) : availableDays.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-center text-xs text-amber-900 space-y-1">
                      <p className="font-bold">در حال حاضر زمان آزادی برای {serviceDetails[selectedService]?.title} وجود ندارد.</p>
                      <p className="text-[11px] text-amber-700">لطفاً شیوه مشاوره دیگری را انتخاب فرمایید یا در روزهای آینده بررسی نمایید.</p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar scroll-smooth">
                      {availableDays.map((day) => {
                        const isSelected = selectedDateStr === day.dateStr;

                        return (
                          <button
                            key={day.id}
                            type="button"
                            onClick={() => setSelectedDateStr(day.dateStr)}
                            className={`shrink-0 w-20 py-2.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                              isSelected
                                ? "bg-teal-800 border-teal-800 text-white shadow-sm"
                                : "bg-white border-slate-200 text-slate-700 hover:border-teal-600 hover:bg-slate-50"
                            }`}>
                            <span
                              className={`text-[11px] font-medium ${isSelected ? "text-teal-200" : "text-slate-500"}`}>
                              {day.dayName}
                            </span>
                            <span className="text-sm font-black tracking-tight">
                              {day.dateFormatted}
                            </span>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                                isSelected
                                  ? "bg-teal-900/60 text-teal-100"
                                  : "bg-teal-50 text-teal-800"
                              }`}>
                              {toPersianDigits(day.availableSlots)} نوبت
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 3. TIME SLOTS GRID GROUPED BY MORNING AND AFTERNOON */}
                <div className="space-y-3.5 pt-1">
                  {currentDaySlots.morning.length > 0 && (
                    <div>
                      <div className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        <span>نوبت صبح (قبل از ساعت ۱۳:۰۰)</span>
                      </div>

                      <div className="grid grid-cols-4 gap-2">
                        {currentDaySlots.morning.map((slot) => {
                          const isSelected = selectedSlot?.id === slot.id;

                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => {
                                setSelectedSlot(slot);
                                setSelectedTimeSlot(toPersianDigits(slot.startTime));
                              }}
                              className={`h-9 rounded-xl text-xs font-bold transition-all font-mono dir-ltr flex items-center justify-center cursor-pointer ${
                                isSelected
                                  ? "bg-teal-800 text-white shadow-xs ring-2 ring-teal-800/20"
                                  : "bg-slate-50 hover:bg-teal-50 text-slate-800 border border-slate-200 hover:border-teal-600"
                              }`}>
                              {toPersianDigits(slot.startTime)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {currentDaySlots.afternoon.length > 0 && (
                    <div>
                      <div className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-600"></span>
                        <span>نوبت عصر (از ساعت ۱۳:۰۰ به بعد)</span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {currentDaySlots.afternoon.map((slot) => {
                          const isSelected = selectedSlot?.id === slot.id;

                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => {
                                setSelectedSlot(slot);
                                setSelectedTimeSlot(toPersianDigits(slot.startTime));
                              }}
                              className={`h-9 rounded-xl text-xs font-bold transition-all font-mono dir-ltr flex items-center justify-center cursor-pointer ${
                                isSelected
                                  ? "bg-teal-800 text-white shadow-xs ring-2 ring-teal-800/20"
                                  : "bg-slate-50 hover:bg-teal-50 text-slate-800 border border-slate-200 hover:border-teal-600"
                              }`}>
                              {toPersianDigits(slot.startTime)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {availableDays.length > 0 && currentDaySlots.morning.length === 0 && currentDaySlots.afternoon.length === 0 && (
                    <div className="p-3 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                      نوبت آزادی در این روز برای شیوه مشاوره انتخابی وجود ندارد.
                    </div>
                  )}
                </div>

                {/* Booking error alert if any */}
                {bookingErrorMessage && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{bookingErrorMessage}</span>
                  </div>
                )}
              </div>

              {/* SECTION B: ALWAYS-VISIBLE STICKY FOOTER */}
              <div className="sticky bottom-0 z-10 bg-white p-5 pt-3.5 border-t border-slate-200/70 shadow-[0_-8px_16px_rgba(0,0,0,0.03)] rounded-b-3xl space-y-3">
                {/* Checkout Summary Box */}
                <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="truncate">
                      {serviceDetails[selectedService]?.title}
                    </span>
                    <span className="font-bold text-teal-800 text-[11px] shrink-0">
                      {currentSelectedDay ? `${currentSelectedDay.dayName} ${currentSelectedDay.dateFormatted}` : "انتخاب نشده"} ·{" "}
                      {selectedTimeSlot || "ساعت تعیین نشده"}
                    </span>
                  </div>

                  <div className="pt-1.5 border-t border-slate-200/70 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      مبلغ قابل پرداخت:
                    </span>
                    <div className="text-right">
                      <span className="text-base sm:text-lg font-black text-slate-900">
                        {formatToman(serviceDetails[selectedService]?.price || 0)}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 mr-1">
                        تومان
                      </span>
                    </div>
                  </div>
                </div>

                {/* Main Persistent CTA Button */}
                <button
                  type="button"
                  onClick={handleProceedBooking}
                  disabled={isSubmittingBooking}
                  className="w-full h-12 rounded-xl bg-teal-800 hover:bg-teal-900 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-teal-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer">
                  {isSubmittingBooking ? (
                    <div className="flex items-center gap-2 text-white">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>در حال ثبت نوبت...</span>
                    </div>
                  ) : (
                    <>
                      <span>ثبت نوبت مشاوره</span>
                      <ChevronLeft className="w-4 h-4 -translate-x-0.5" />
                    </>
                  )}
                </button>

                {/* Trust guarantee line */}
                <div className="text-center pt-0.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>تضمین بازگشت کامل وجه تا ۲ ساعت پیش از نوبت</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 6. BOOKING CONFIRMATION MODAL */}
      {bookingConfirmationModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-200 shadow-2xl relative text-right space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-xl font-black text-slate-900">
                نوبت شما با موفقیت رزرو شد
              </h3>
              <p className="text-xs text-slate-500">
                پیامک تایید حاوی لینک اختصاصی اتاق مشاوره به شماره زیر ارسال شد
              </p>
            </div>

            {/* Appointment Details Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">پزشک معالج:</span>
                <span className="font-bold text-slate-900">
                  {doctorProfile.name}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">نوع نوبت:</span>
                <span className="font-bold text-teal-800">
                  {serviceDetails[selectedService].title}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">زمان حضور آنلاین:</span>
                <span className="font-bold text-slate-900">
                  {currentSelectedDay?.fullDate || currentSelectedDay?.dateFormatted || "زمان ثبت‌شده"} ساعت {selectedTimeSlot}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">شماره ثبت شده:</span>
                <span className="font-mono text-slate-900 font-bold">
                  {toPersianDigits(patientPhoneNumber)}
                </span>
              </div>

              <div className="flex justify-between border-t border-slate-200 pt-2 text-slate-900">
                <span className="font-bold">مبلغ نهایی پرداخت‌شده:</span>
                <span className="font-bold text-emerald-700">
                  {formatToman(serviceDetails[selectedService].price)} تومان
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/70 text-[11px] text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                ۱۰ دقیقه پیش از ساعت مقرر، پیامک یادآوری صوتی و متنی جهت حضور در جلسه مشاوره برای سالمند گرامی ارسال خواهد شد.
              </span>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setBookingConfirmationModal(false);
                  router.push("/patient/dashboard");
                }}
                className="w-full h-11 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold transition-colors cursor-pointer">
                مشاهده نوبت در داشبورد بیمار
              </button>

              <button
                type="button"
                onClick={() => setBookingConfirmationModal(false)}
                className="w-full h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer">
                بستن و ماندن در صفحه
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
