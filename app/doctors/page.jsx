"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import {
  Stethoscope,
  Search,
  Filter,
  SlidersHorizontal,
  Star,
  Calendar,
  Clock,
  Video,
  Phone,
  Building2,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowLeft,
  User,
  Users,
  HeartPulse,
  Brain,
  Pill,
  Activity,
  Moon,
  Droplet,
  Eye,
  Bone,
  Sparkles,
  AlertCircle,
  Check,
  PhoneCall,
  RotateCcw,
  LayoutGrid,
  Layers,
  Award,
  ThumbsUp,
  MapPin,
  HelpCircle,
  BadgeCheck,
  Apple,
  MessageSquareQuote,
} from "lucide-react";
import { ALL_DOCTORS } from "../../src/data/doctorsData.js";
import { DOCTOR_CATEGORIES } from "../../src/data/categories.js";
import { toPersianDigits } from "../../src/utils/formatters";
import { api } from "../../src/services/apiClient";
import { AppointmentService, APPOINTMENTS_UPDATED_EVENT } from "../../src/services/appointmentService";
import { getSession } from "../../src/utils/auth";

// Specialty icon mapping with custom color styles
const SPECIALTY_META = {
  geriatrics: {
    icon: Activity,
    bgLight: "bg-emerald-50",
    textCol: "text-emerald-700",
    borderCol: "border-emerald-200",
    badgeBg: "bg-emerald-100 text-emerald-800",
    gradient: "from-emerald-500/10 to-teal-500/5",
  },
  cardiology: {
    icon: HeartPulse,
    bgLight: "bg-rose-50",
    textCol: "text-rose-700",
    borderCol: "border-rose-200",
    badgeBg: "bg-rose-100 text-rose-800",
    gradient: "from-rose-500/10 to-pink-500/5",
  },
  pharmacology: {
    icon: Pill,
    bgLight: "bg-teal-50",
    textCol: "text-teal-700",
    borderCol: "border-teal-200",
    badgeBg: "bg-teal-100 text-teal-800",
    gradient: "from-teal-500/10 to-emerald-500/5",
  },
  nutrition: {
    icon: Apple,
    bgLight: "bg-lime-50",
    textCol: "text-lime-700",
    borderCol: "border-lime-200",
    badgeBg: "bg-lime-100 text-lime-800",
    gradient: "from-lime-500/10 to-green-500/5",
  },
  neurology: {
    icon: Brain,
    bgLight: "bg-indigo-50",
    textCol: "text-indigo-700",
    borderCol: "border-indigo-200",
    badgeBg: "bg-indigo-100 text-indigo-800",
    gradient: "from-indigo-500/10 to-violet-500/5",
  },
  endocrinology: {
    icon: Pill,
    bgLight: "bg-amber-50",
    textCol: "text-amber-700",
    borderCol: "border-amber-200",
    badgeBg: "bg-amber-100 text-amber-800",
    gradient: "from-amber-500/10 to-orange-500/5",
  },
  orthopedics: {
    icon: Bone,
    bgLight: "bg-teal-50",
    textCol: "text-teal-700",
    borderCol: "border-teal-200",
    badgeBg: "bg-teal-100 text-teal-800",
    gradient: "from-teal-500/10 to-emerald-500/5",
  },
  psychiatry: {
    icon: Moon,
    bgLight: "bg-sky-50",
    textCol: "text-sky-700",
    borderCol: "border-sky-200",
    badgeBg: "bg-sky-100 text-sky-800",
    gradient: "from-sky-500/10 to-blue-500/5",
  },
  "urology-nephrology": {
    icon: Droplet,
    bgLight: "bg-cyan-50",
    textCol: "text-cyan-700",
    borderCol: "border-cyan-200",
    badgeBg: "bg-cyan-100 text-cyan-800",
    gradient: "from-cyan-500/10 to-teal-500/5",
  },
  "ophthalmology-ent": {
    icon: Eye,
    bgLight: "bg-purple-50",
    textCol: "text-purple-700",
    borderCol: "border-purple-200",
    badgeBg: "bg-purple-100 text-purple-800",
    gradient: "from-purple-500/10 to-fuchsia-500/5",
  },
};

const POPULAR_SEARCH_TAGS = [
  "فشار خون",
  "تست حافظه و آلزایمر",
  "پوکی استخوان",
  "دیابت سالمندان",
  "تداخل دارویی",
  "بی‌خوابی",
  "بزرگی پروستات",
  "آب مروارید",
];

export default function DoctorsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL state sync
  const initialCategoryParam = searchParams.get("category");
  const initialQueryParam =
    searchParams.get("query") ||
    searchParams.get("q") ||
    searchParams.get("search") ||
    searchParams.get("specialty") ||
    "";

  // Helper to match category from ID or query title
  const resolveCategory = (catParam, qParam) => {
    if (catParam && (catParam === "all" || DOCTOR_CATEGORIES.some((c) => c.id === catParam))) {
      return catParam;
    }
    if (qParam) {
      const match = DOCTOR_CATEGORIES.find(
        (c) =>
          c.id === qParam ||
          c.title.includes(qParam) ||
          qParam.includes(c.title) ||
          (c.subcategories && c.subcategories.some((s) => s.filterQuery === qParam || s.title.includes(qParam)))
      );
      if (match) return match.id;
    }
    return "all";
  };

  const initialResolvedCategory = resolveCategory(initialCategoryParam, initialQueryParam);
  const initialResolvedSearch =
    initialResolvedCategory !== "all" && DOCTOR_CATEGORIES.some((c) => c.title.includes(initialQueryParam) || initialQueryParam.includes(c.title))
      ? ""
      : initialQueryParam;

  // Filter States
  const [searchQuery, setSearchQuery] = useState(initialResolvedSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialResolvedCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState(
    searchParams.get("sub") || "",
  );
  const [consultationType, setConsultationType] = useState("all"); // 'all' | 'video' | 'phone' | 'in_person'
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(false);
  const [selectedGender, setSelectedGender] = useState("all"); // 'all' | 'female' | 'male'
  const [sortBy, setSortBy] = useState("rating"); // 'rating' | 'consultations' | 'slot' | 'price_asc'
  const [maxPrice, setMaxPrice] = useState(500000);
  const [viewMode, setViewMode] = useState("grouped"); // 'grouped' (separate specialties) | 'grid' (flat unified)
  const [mobileFilterDrawerOpen, setMobileFilterDrawerOpen] = useState(false);

  // Dynamic doctors state backed by SQLite REST API
  const [doctorsList, setDoctorsList] = useState(ALL_DOCTORS);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);

  useEffect(() => {
    setIsLoadingDoctors(true);
    api.get("/doctors")
      .then((res) => {
        if (res.success && Array.isArray(res.doctors) && res.doctors.length > 0) {
          setDoctorsList(res.doctors);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingDoctors(false));
  }, []);

  // Quick booking modal state
  const [quickBookingDoctor, setQuickBookingDoctor] = useState(null);
  const [bookingSuccessModal, setBookingSuccessModal] = useState(false);
  const [bookedDetails, setBookedDetails] = useState(null);
  const [quickBookingPhone, setQuickBookingPhone] = useState("09123456789");
  const [isSubmittingQuickBooking, setIsSubmittingQuickBooking] = useState(false);
  const [quickBookingError, setQuickBookingError] = useState(null);

  // Sync category changes with URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== "all") {
      params.set("category", selectedCategory);
    }
    if (selectedSubcategory) {
      params.set("sub", selectedSubcategory);
    }
    if (searchQuery.trim()) {
      params.set("q", searchQuery.trim());
    }
    const newQuery = params.toString();
    const currentQuery = searchParams.toString();
    if (newQuery !== currentQuery) {
      setSearchParams(params, { replace: true });
    }
  }, [selectedCategory, selectedSubcategory, searchQuery]);

  // Sync changes from external URL transitions (e.g. mega menu clicks)
  useEffect(() => {
    const cat = searchParams.get("category");
    const q =
      searchParams.get("query") ||
      searchParams.get("q") ||
      searchParams.get("search") ||
      searchParams.get("specialty");

    if (cat && (cat === "all" || DOCTOR_CATEGORIES.some((c) => c.id === cat))) {
      setSelectedCategory((prev) => (prev !== cat ? cat : prev));
    } else if (q) {
      const match = DOCTOR_CATEGORIES.find(
        (c) =>
          c.id === q ||
          c.title.includes(q) ||
          q.includes(c.title) ||
          (c.subcategories && c.subcategories.some((s) => s.filterQuery === q || s.title.includes(q)))
      );
      if (match) {
        setSelectedCategory((prev) => (prev !== match.id ? match.id : prev));
        setSelectedSubcategory((prev) => (prev !== "" ? "" : prev));
      } else {
        setSearchQuery((prev) => (prev !== q ? q : prev));
      }
    }
  }, [searchParams]);

  // Format currency in Persian with Toman
  const formatToman = (amount) => {
    return toPersianDigits(Number(amount).toLocaleString("en-US"));
  };

  // Active category definition
  const currentCategoryObj = useMemo(() => {
    if (selectedCategory === "all") return null;
    return DOCTOR_CATEGORIES.find((cat) => cat.id === selectedCategory) || null;
  }, [selectedCategory]);

  // Count active filters
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== "all") count++;
    if (selectedSubcategory) count++;
    if (consultationType !== "all") count++;
    if (onlyOnline) count++;
    if (onlyAvailableToday) count++;
    if (selectedGender !== "all") count++;
    if (maxPrice < 500000) count++;
    if (searchQuery.trim()) count++;
    return count;
  }, [
    selectedCategory,
    selectedSubcategory,
    consultationType,
    onlyOnline,
    onlyAvailableToday,
    selectedGender,
    maxPrice,
    searchQuery,
  ]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedSubcategory("");
    setConsultationType("all");
    setOnlyOnline(false);
    setOnlyAvailableToday(false);
    setSelectedGender("all");
    setMaxPrice(500000);
    setSortBy("rating");
  };

  // Filtered and sorted doctors
  const filteredDoctors = useMemo(() => {
    return doctorsList.filter((doctor) => {
      // 1. Search Query Match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchName = doctor.name?.toLowerCase().includes(query);
        const matchSpecialty = doctor.specialty?.toLowerCase().includes(query);
        const matchSub = doctor.subSpecialty?.toLowerCase().includes(query);
        const matchHospital = doctor.hospital?.toLowerCase().includes(query);
        const matchCode = doctor.councilCode?.toLowerCase().includes(query);
        const matchDiseases = doctor.focusDiseases?.some((d) =>
          d.toLowerCase().includes(query),
        );
        const matchBio = doctor.bio?.toLowerCase().includes(query);

        if (
          !matchName &&
          !matchSpecialty &&
          !matchSub &&
          !matchHospital &&
          !matchCode &&
          !matchDiseases &&
          !matchBio
        ) {
          return false;
        }
      }

      // 2. Category Filter
      if (selectedCategory !== "all" && doctor.category !== selectedCategory) {
        return false;
      }

      // 3. Subcategory Filter
      if (selectedSubcategory) {
        const sub = selectedSubcategory.toLowerCase();
        const matchFocus = doctor.focusDiseases?.some((d) =>
          d.toLowerCase().includes(sub),
        );
        const matchSubSpec = doctor.subSpecialty?.toLowerCase().includes(sub);
        if (!matchFocus && !matchSubSpec) {
          return false;
        }
      }

      // 4. Consultation Type
      if (consultationType !== "all") {
        if (!doctor.consultationTypes?.includes(consultationType)) {
          return false;
        }
      }

      // 5. Online Status
      if (onlyOnline && !doctor.isOnline) {
        return false;
      }

      // 6. Available Today
      if (onlyAvailableToday && !doctor.availableToday) {
        return false;
      }

      // 7. Gender Filter
      if (selectedGender !== "all" && doctor.gender !== selectedGender) {
        return false;
      }

      // 8. Max Price
      const minDoctorFee = Math.min(
        doctor.pricing?.video || 999999,
        doctor.pricing?.phone || 999999,
      );
      if (minDoctorFee > maxPrice) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "rating") {
        return (b.rating || 0) - (a.rating || 0);
      }
      if (sortBy === "consultations") {
        return (b.consultationCountNum || 0) - (a.consultationCountNum || 0);
      }
      if (sortBy === "price_asc") {
        return (a.pricing?.video || 0) - (b.pricing?.video || 0);
      }
      if (sortBy === "slot") {
        if (a.availableToday && !b.availableToday) return -1;
        if (!a.availableToday && b.availableToday) return 1;
        return (b.rating || 0) - (a.rating || 0);
      }
      return 0;
    });
  }, [
    doctorsList,
    searchQuery,
    selectedCategory,
    selectedSubcategory,
    consultationType,
    onlyOnline,
    onlyAvailableToday,
    selectedGender,
    maxPrice,
    sortBy,
  ]);

  // Grouped doctors by category (for distinct specialty presentation)
  const groupedDoctors = useMemo(() => {
    const groups = [];

    DOCTOR_CATEGORIES.forEach((cat) => {
      // If a category is selected and it's not this one, skip
      if (selectedCategory !== "all" && selectedCategory !== cat.id) {
        return;
      }

      const doctorsInCat = filteredDoctors.filter(
        (doc) => doc.category === cat.id,
      );
      if (doctorsInCat.length > 0) {
        groups.push({
          category: cat,
          meta: SPECIALTY_META[cat.id] || SPECIALTY_META["geriatrics"],
          doctors: doctorsInCat,
        });
      }
    });

    return groups;
  }, [filteredDoctors, selectedCategory]);

  // Handle Quick Booking with real SQLite API integration
  const handleConfirmQuickBooking = async (e) => {
    e.preventDefault();
    if (!quickBookingDoctor) return;

    setIsSubmittingQuickBooking(true);
    setQuickBookingError(null);

    try {
      const session = getSession();
      const pName = session?.name || "بیمار محترم";
      const pPhone = quickBookingPhone?.trim() || session?.phone || "09123456789";

      // Calculate slot date and times
      const today = new Date();
      let slotDate = today.toISOString().split("T")[0];
      const slotText = quickBookingDoctor.nextAvailableSlot || "";
      if (slotText.includes("فردا")) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        slotDate = tomorrow.toISOString().split("T")[0];
      }

      // Extract time e.g. "۱۷:۰۰" -> "17:00"
      const matchTime = slotText.match(/[۰-۹0-9]{2}:[۰-۹0-9]{2}/);
      let startTime = "17:00";
      if (matchTime) {
        startTime = matchTime[0].replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString());
      }
      const [startHour, startMin] = startTime.split(":").map(Number);
      const endHour = startMin + 30 >= 60 ? (startHour + 1) % 24 : startHour;
      const endMin = (startMin + 30) % 60;
      const endTime = `${String(endHour).padStart(2, "0")}:${String(endMin).padStart(2, "0")}`;

      const result = AppointmentService.createAppointment({
        doctorId: quickBookingDoctor.id || "doc-001",
        patientId: session?.role === "patient" ? "pt-current" : "pt-guest",
        patientName: pName,
        patientAge: 70,
        patientPhone: pPhone,
        date: slotDate,
        startTime: startTime,
        endTime: endTime,
        type: "video",
        typeTitle: "مشاوره تصویری آنلاین",
        price: quickBookingDoctor.pricing?.video || 350000,
        reason: "رزرو فوری مشاوره از فهرست پزشکان",
        meetLink: `https://meet.jit.si/Panah-Doctor-${quickBookingDoctor.id || "doc-001"}`,
        status: "confirmed",
      });

      if (!result.success) {
        setQuickBookingError(result.error || "خطا در ثبت نوبت.");
        setIsSubmittingQuickBooking(false);
        return;
      }

      setBookedDetails({
        doctor: quickBookingDoctor,
        time: quickBookingDoctor.nextAvailableSlot,
        code: result.appointment?.id || ("APT-" + Math.floor(100000 + Math.random() * 900000)),
        appointment: result.appointment,
      });
      setQuickBookingDoctor(null);
      setBookingSuccessModal(true);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("appointmentChanged"));
      }
    } catch (err) {
      setQuickBookingError("خطا در برقراری ارتباط با سرور نوبت‌دهی.");
    } finally {
      setIsSubmittingQuickBooking(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#fafbfa] text-slate-800 font-sans pb-24"
      dir="rtl"
      style={{
        fontFamily: "'IRANSansXFaNum', 'IRANSansX', 'Vazirmatn', sans-serif",
      }}>
      {/* 1. HERO & SEARCH HEADER */}
      <section className="relative bg-gradient-to-b from-white via-slate-50 to-[#fafbfa] border-b border-slate-200/70 pt-8 pb-12 px-4 sm:px-6 overflow-hidden">
        {/* Soft background glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-teal-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-10 left-1/4 w-80 h-80 bg-emerald-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-slate-600 mb-6">
            <Link to="/" className="hover:text-teal-800 transition-colors">
              صفحه نخست
            </Link>
            <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-800 font-bold">
              لیست پزشکان و تخصص‌ها
            </span>
            {selectedCategory !== "all" && currentCategoryObj && (
              <>
                <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-teal-800 font-bold">
                  {currentCategoryObj.title}
                </span>
              </>
            )}
          </nav>

          {/* Title & Description */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/70 text-teal-800 text-xs font-bold mb-3 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                <span>سامانه نوبت‌دهی و مشاوره آنلاین پزشکان سالمندان پناه</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-snug">
                پزشکان متخصص و فوق‌تخصص سالمندان
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                ارتباط مستقیم با برترین اساتید طب سالمندی، قلب، مغز و اعصاب، غدد
                و ارتوپدی به صورت مشاوره تصویری، تلفنی و نوبت حضوری
              </p>
            </div>

            {/* Quick Stat Highlights */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0 bg-white/80 backdrop-blur-xs p-2.5 rounded-2xl border border-slate-200/70 shadow-2xs">
              <div className="px-3.5 py-2 text-center border-l border-slate-100">
                <div className="text-base sm:text-lg font-black text-teal-800">
                  {toPersianDigits(doctorsList.length)} پزشک
                </div>
                <div className="text-[11px] text-slate-600 font-medium">
                  متخصص تایید شده
                </div>
              </div>
              <div className="px-3.5 py-2 text-center border-l border-slate-100">
                <div className="text-base sm:text-lg font-black text-emerald-800">
                  ۹۸٪
                </div>
                <div className="text-[11px] text-slate-600 font-medium">
                  رضایت بیماران
                </div>
              </div>
              <div className="px-3.5 py-2 text-center">
                <div className="text-base sm:text-lg font-black text-slate-800">
                  ۸ تخصص
                </div>
                <div className="text-[11px] text-slate-600 font-medium">
                  تفکیک کلینیکی
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Search Bar Box */}
          <div className="bg-white p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="flex flex-col md:flex-row items-center gap-3">
              {/* Search input with icon */}
              <div className="relative flex-1 w-full">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجوی نام پزشک، تخصص، بیماری (مانند فشار خون، آلزایمر، پوکی استخوان)..."
                  className="w-full pr-12 pl-10 py-3.5 bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 transition-all font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Consultation type quick filter */}
              <div className="w-full md:w-auto flex items-center gap-2">
                <select
                  value={consultationType}
                  onChange={(e) => setConsultationType(e.target.value)}
                  aria-label="نوع مشاوره"
                  className="w-full md:w-44 py-3.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl text-sm font-bold text-slate-700 focus:outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 transition-all cursor-pointer">
                  <option value="all">همه نوع مشاوره‌ها</option>
                  <option value="video">🎥 مشاوره تصویری</option>
                  <option value="phone">📞 مشاوره تلفنی</option>
                  <option value="in_person">🏥 مطب حضوری</option>
                </select>

                {/* Mobile Filter Button */}
                <button
                  type="button"
                  onClick={() => setMobileFilterDrawerOpen(true)}
                  className="lg:hidden flex items-center gap-2 py-3.5 px-4 bg-teal-50 border border-teal-200 text-teal-800 font-bold rounded-xl text-sm shrink-0">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>فیلترها ({toPersianDigits(activeFiltersCount)})</span>
                </button>
              </div>
            </div>

            {/* Popular Search Suggestion Tags */}
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
              <span className="text-slate-600 shrink-0 font-medium">
                بیشترین جستجوها:
              </span>
              {POPULAR_SEARCH_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(tag)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    searchQuery === tag
                      ? "bg-teal-700 text-white font-bold"
                      : "bg-slate-100 hover:bg-teal-50 hover:text-teal-800 text-slate-600 font-medium"
                  }`}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. DEDICATED SPECIALTIES SECTION (تفکیک تخصص‌ها) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                تفکیک تخصصی کلینیک‌های پناه
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              جهت مشاهده پزشکان هر گروه، تخصص مورد نظر را انتخاب فرمایید:
            </p>
          </div>

          {/* View mode toggle: Grouped by specialty vs Unified grid */}
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl shadow-2xs self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode("grouped")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "grouped"
                  ? "bg-teal-700 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}>
              <Layers className="w-3.5 h-3.5" />
              <span>تفکیک تخصص‌ها</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "grid"
                  ? "bg-teal-700 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}>
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>فهرست یکپارچه</span>
            </button>
          </div>
        </div>

        {/* Specialties Grid Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {/* "All" Card */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSelectedSubcategory("");
            }}
            className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between cursor-pointer group ${
              selectedCategory === "all"
                ? "bg-teal-800 text-white border-teal-800 shadow-md ring-2 ring-teal-600/30"
                : "bg-white hover:bg-teal-50/50 border-slate-200/80 text-slate-800 shadow-2xs"
            }`}>
            <div className="flex items-center justify-between mb-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  selectedCategory === "all"
                    ? "bg-white/20 text-white"
                    : "bg-teal-50 text-teal-800"
                }`}>
                <Stethoscope className="w-5 h-5" />
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                  selectedCategory === "all"
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}>
                {toPersianDigits(doctorsList.length)}
              </span>
            </div>
            <div>
              <div className="text-xs sm:text-sm font-black truncate">
                همه تخصص‌ها
              </div>
              <div
                className={`text-[10px] mt-0.5 truncate ${
                  selectedCategory === "all"
                    ? "text-teal-100"
                    : "text-slate-600"
                }`}>
                مشاهده تمام پزشکان
              </div>
            </div>
          </button>

          {/* 8 Medical Specialties */}
          {DOCTOR_CATEGORIES.map((category) => {
            const meta =
              SPECIALTY_META[category.id] || SPECIALTY_META["geriatrics"];
            const Icon = meta.icon;
            const isSelected = selectedCategory === category.id;
            const doctorCount = doctorsList.filter(
              (d) => d.category === category.id,
            ).length;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  if (isSelected) {
                    setSelectedCategory("all");
                    setSelectedSubcategory("");
                  } else {
                    setSelectedCategory(category.id);
                    setSelectedSubcategory("");
                  }
                }}
                className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between cursor-pointer group ${
                  isSelected
                    ? `${category.id === "cardiology" ? "bg-rose-700" : category.id === "neurology" ? "bg-indigo-700" : "bg-teal-800"} text-white border-transparent shadow-md ring-2 ring-teal-600/20`
                    : "bg-white hover:bg-slate-50 border-slate-200/80 text-slate-800 shadow-2xs hover:border-slate-300"
                }`}>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : `${meta.bgLight} ${meta.textCol}`
                    }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}>
                    {toPersianDigits(doctorCount)}
                  </span>
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black truncate">
                    {category.title}
                  </div>
                  <div
                    className={`text-[10px] mt-0.5 truncate ${
                      isSelected ? "text-white/80" : "text-slate-600"
                    }`}>
                    {category.badge}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Subcategories Horizontal Filter Bar (Shown when a specialty is selected) */}
        {currentCategoryObj && (
          <div className="mt-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-700 shrink-0">
                زیرمجموعه‌های {currentCategoryObj.title}:
              </span>
              <button
                type="button"
                onClick={() => setSelectedSubcategory("")}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  !selectedSubcategory
                    ? "bg-teal-700 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}>
                همه (
                {toPersianDigits(
                  doctorsList.filter(
                    (d) => d.category === currentCategoryObj.id,
                  ).length,
                )}
                )
              </button>
              {currentCategoryObj.subcategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() =>
                    setSelectedSubcategory(sub.filterQuery || sub.title)
                  }
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                    selectedSubcategory === (sub.filterQuery || sub.title)
                      ? "bg-teal-700 text-white font-bold"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}>
                  {sub.title}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedSubcategory("");
              }}
              className="text-xs text-rose-600 hover:text-rose-800 font-bold shrink-0 flex items-center gap-1">
              <X className="w-3.5 h-3.5" />
              <span>حذف فیلتر تخصص</span>
            </button>
          </div>
        )}
      </section>

      {/* 3. MAIN CONTENT: SIDEBAR FILTERS & DOCTORS DIRECTORY */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* DESKTOP FILTER SIDEBAR */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs space-y-6">
              {/* Header with clear filters */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-teal-700" />
                  <span className="text-sm font-black text-slate-900">
                    فیلترهای پیشرفته
                  </span>
                  {activeFiltersCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 text-xs font-bold flex items-center justify-center">
                      {toPersianDigits(activeFiltersCount)}
                    </span>
                  )}
                </div>
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer">
                    <RotateCcw className="w-3 h-3" />
                    <span>پاکسازی</span>
                  </button>
                )}
              </div>

              {/* Category Dropdown Selector */}
              <div className="space-y-2">
                <label htmlFor="category-select" className="text-xs font-bold text-slate-700 block">
                  رشته و شاخه تخصصی
                </label>
                <div className="relative">
                  <select
                    id="category-select"
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setSelectedSubcategory("");
                    }}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-teal-700 focus:outline-none transition-all cursor-pointer">
                    <option value="all">همه تخصص‌ها ({toPersianDigits(doctorsList.length)})</option>
                    {DOCTOR_CATEGORIES.map((cat) => {
                      const count = doctorsList.filter((d) => d.category === cat.id).length;
                      return (
                        <option key={cat.id} value={cat.id}>
                          {cat.title} ({toPersianDigits(count)})
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Status & Availability Toggles */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 block">
                  وضعیت حضور
                </label>
                <div className="space-y-2">
                  <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>پزشکان آنلاین هم‌اکنون</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={onlyOnline}
                      onChange={(e) => setOnlyOnline(e.target.checked)}
                      className="w-4 h-4 text-teal-600 rounded-sm focus:ring-teal-500 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <Calendar className="w-3.5 h-3.5 text-teal-700" />
                      <span>دارای نوبت خالی امروز</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={onlyAvailableToday}
                      onChange={(e) => setOnlyAvailableToday(e.target.checked)}
                      className="w-4 h-4 text-teal-600 rounded-sm focus:ring-teal-500 cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Consultation Type Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  نوع مشاوره
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setConsultationType("all")}
                    className={`py-2 px-2.5 rounded-xl font-bold transition-all ${
                      consultationType === "all"
                        ? "bg-teal-700 text-white shadow-2xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}>
                    همه روش‌ها
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsultationType("video")}
                    className={`py-2 px-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1 ${
                      consultationType === "video"
                        ? "bg-teal-700 text-white shadow-2xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}>
                    <Video className="w-3.5 h-3.5" />
                    <span>تصویری</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsultationType("phone")}
                    className={`py-2 px-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1 ${
                      consultationType === "phone"
                        ? "bg-teal-700 text-white shadow-2xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}>
                    <Phone className="w-3.5 h-3.5" />
                    <span>تلفنی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsultationType("in_person")}
                    className={`py-2 px-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1 ${
                      consultationType === "in_person"
                        ? "bg-teal-700 text-white shadow-2xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}>
                    <Building2 className="w-3.5 h-3.5" />
                    <span>حضوری</span>
                  </button>
                </div>
              </div>

              {/* Gender Preference */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  جنسیت پزشک
                </label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedGender("all")}
                    className={`py-2 rounded-xl font-bold transition-all ${
                      selectedGender === "all"
                        ? "bg-teal-700 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}>
                    همه
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedGender("female")}
                    className={`py-2 rounded-xl font-bold transition-all ${
                      selectedGender === "female"
                        ? "bg-teal-700 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}>
                    خانم
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedGender("male")}
                    className={`py-2 rounded-xl font-bold transition-all ${
                      selectedGender === "male"
                        ? "bg-teal-700 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}>
                    آقا
                  </button>
                </div>
              </div>

              {/* Max Fee Slider */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">
                    سقف هزینه مشاوره:
                  </span>
                  <span className="font-black text-teal-800">
                    تا {formatToman(maxPrice)} تومان
                  </span>
                </div>
                <input
                  type="range"
                  min="250000"
                  max="500000"
                  step="25000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-teal-700 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-600">
                  <span>۲۵۰ هزار</span>
                  <span>۵۰۰ هزار</span>
                </div>
              </div>

              {/* Elderly Accessibility Reassurance Card */}
              <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-100 text-xs text-teal-900 leading-relaxed">
                <div className="flex items-center gap-1.5 font-bold mb-1 text-teal-950">
                  <ShieldCheck className="w-4 h-4 text-teal-700" />
                  <span>پایش ویژه سالمندان</span>
                </div>
                تمامی پزشکان پناه آموزش دیده برای ارتباط صبورانه و خطوط
                صوتی-تصویری پرسرعت بدون معطلی هستند.
              </div>
            </div>
          </aside>

          {/* MAIN DOCTORS LIST AREA */}
          <main className="lg:col-span-3">
            {/* Control Bar: Match Count & Sorting */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-slate-900">
                  {toPersianDigits(filteredDoctors.length)} پزشک متخصص
                </span>
                <span className="text-xs text-slate-600">
                  {selectedCategory !== "all"
                    ? `در ${currentCategoryObj?.title}`
                    : "در تمامی تخصص‌ها"}
                </span>
              </div>

              {/* Sorting Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs">
                <span className="text-slate-600 shrink-0 font-medium hidden md:inline">
                  مرتب‌سازی:
                </span>
                <button
                  type="button"
                  onClick={() => setSortBy("rating")}
                  className={`shrink-0 px-3 py-1.5 rounded-xl font-bold transition-all ${
                    sortBy === "rating"
                      ? "bg-teal-700 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}>
                  بالاترین امتیاز
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy("consultations")}
                  className={`shrink-0 px-3 py-1.5 rounded-xl font-bold transition-all ${
                    sortBy === "consultations"
                      ? "bg-teal-700 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}>
                  بیشترین مشاوره
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy("slot")}
                  className={`shrink-0 px-3 py-1.5 rounded-xl font-bold transition-all ${
                    sortBy === "slot"
                      ? "bg-teal-700 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}>
                  نزدیک‌ترین نوبت
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy("price_asc")}
                  className={`shrink-0 px-3 py-1.5 rounded-xl font-bold transition-all ${
                    sortBy === "price_asc"
                      ? "bg-teal-700 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}>
                  کمترین هزینه
                </button>
              </div>
            </div>

            {/* Loading / Empty State */}
            {isLoadingDoctors ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-white rounded-3xl border border-slate-200/80 p-6 animate-pulse flex flex-col sm:flex-row gap-6">
                    <div className="w-24 h-24 rounded-2xl bg-slate-200 shrink-0" />
                    <div className="flex-1 space-y-3">
                      <div className="h-6 w-48 bg-slate-200 rounded-lg" />
                      <div className="h-4 w-32 bg-slate-100 rounded-lg" />
                      <div className="h-4 w-64 bg-slate-100 rounded-lg" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredDoctors.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 text-center shadow-2xs max-w-lg mx-auto my-8 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-100">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-1.5">
                    پزشکی با این مشخصات یافت نشد
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm mx-auto">
                    عبارت جستجو یا فیلترهای انتخابی را تغییر دهید تا پزشکان مرتبط نمایش داده شوند.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-6 py-3 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-bold text-sm shadow-md transition-all inline-flex items-center gap-2 cursor-pointer active:scale-95">
                    <RotateCcw className="w-4 h-4" />
                    <span>نمایش همه پزشکان</span>
                  </button>
                </div>
              </div>
            ) : viewMode === "grouped" ? (
              /* VIEW MODE 1: GROUPED BY SPECIALTY (تفکیک مجزا برای هر تخصص) */
              <div className="space-y-12">
                {groupedDoctors.map(({ category, meta, doctors }) => {
                  const Icon = meta.icon;
                  return (
                    <section
                      key={category.id}
                      className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-6">
                      {/* Specialty Section Header Card */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${meta.bgLight} ${meta.textCol}`}>
                            <Icon className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                                {category.title}
                              </h3>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${meta.badgeBg}`}>
                                {toPersianDigits(doctors.length)} پزشک فعال
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                              {category.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory(category.id);
                            setViewMode("grid");
                          }}
                          className="text-xs font-bold text-teal-800 hover:text-teal-900 flex items-center gap-1 shrink-0 self-end sm:self-auto cursor-pointer">
                          <span>مشاهده همه این تخصص</span>
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Doctor Cards Grid inside this specialty */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {doctors.map((doctor) => (
                          <DoctorCard
                            key={doctor.id}
                            doctor={doctor}
                            formatToman={formatToman}
                            onQuickBook={() => setQuickBookingDoctor(doctor)}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              /* VIEW MODE 2: UNIFIED GRID (فهرست کامل یکپارچه) */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredDoctors.map((doctor) => (
                  <DoctorCard
                    key={doctor.id}
                    doctor={doctor}
                    formatToman={formatToman}
                    onQuickBook={() => setQuickBookingDoctor(doctor)}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* 4. QUICK BOOKING MODAL */}
      {quickBookingDoctor && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200"
            dir="rtl">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <img
                  src={quickBookingDoctor.avatar}
                  alt={quickBookingDoctor.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <h4 className="text-base font-black text-slate-900">
                    رزرو فوری نوبت با {quickBookingDoctor.name}
                  </h4>
                  <div className="text-xs text-slate-600">
                    {quickBookingDoctor.specialty}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickBookingDoctor(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Booking Form */}
            <form
              onSubmit={handleConfirmQuickBooking}
              className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  نوع مشاوره انتخابی:
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 rounded-xl border border-teal-600 bg-teal-50/50 flex items-center gap-2 font-bold text-teal-900">
                    <Video className="w-4 h-4 text-teal-700" />
                    <span>مشاوره تصویری آنلاین</span>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 text-slate-600 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span>مشاوره تلفنی مستقیم</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  نزدیک‌ترین زمان قابل رزرو:
                </label>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-black text-slate-800">
                    <Clock className="w-4 h-4 text-teal-700" />
                    <span>{quickBookingDoctor.nextAvailableSlot}</span>
                  </span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                    نوبت تایید شده
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  شماره تلفن همراه بیمار (سالمند):
                </label>
                <input
                  type="tel"
                  value={quickBookingPhone}
                  onChange={(e) => setQuickBookingPhone(e.target.value)}
                  required
                  placeholder="۰۹۱۲..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-teal-600"
                />
                <span className="text-[11px] text-slate-600 mt-1 block">
                  لینک ورود به مشاوره بلافاصله از طریق پیامک برای این شماره ارسال
                  می‌شود.
                </span>
              </div>

              {quickBookingError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {quickBookingError}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-600 block">
                    مبلغ مشاوره تصویری:
                  </span>
                  <span className="text-base font-black text-teal-800">
                    {formatToman(quickBookingDoctor.pricing.video)} تومان
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/doctors/${quickBookingDoctor.id}`}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors">
                    پروفایل کامل
                  </Link>
                  <button
                    type="submit"
                    disabled={isSubmittingQuickBooking}
                    className="px-6 py-2.5 rounded-xl bg-teal-800 hover:bg-teal-900 disabled:opacity-50 text-white text-xs font-bold shadow-md transition-colors cursor-pointer">
                    {isSubmittingQuickBooking ? "در حال ثبت نوبت..." : "تایید و ثبت نهایی نوبت"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. SUCCESS MODAL */}
      {bookingSuccessModal && bookedDetails && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 text-center shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95"
            dir="rtl">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h4 className="text-xl font-black text-slate-900 mb-2">
              نوبت شما با موفقیت ثبت شد
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
              نوبت مشاوره با {bookedDetails.doctor.name} در ساعت{" "}
              {bookedDetails.time} رزرو گردید. پیامک تایید حاوی لینک مشاوره
              تصویری ارسال شد.
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-right space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-slate-600">کد رهگیری نوبت:</span>
                <span className="font-black text-slate-800 font-mono">
                  {bookedDetails.code}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">پزشک معالج:</span>
                <span className="font-bold text-slate-800">
                  {bookedDetails.doctor.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">تخصص:</span>
                <span className="font-bold text-teal-800">
                  {bookedDetails.doctor.specialty}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setBookingSuccessModal(false)}
              className="w-full py-3.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-sm font-bold shadow-md transition-colors cursor-pointer">
              متوجه شدم و بازگشت
            </button>
          </div>
        </div>
      )}

      {/* 6. MOBILE FILTER DRAWER */}
      {mobileFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileFilterDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-white shadow-2xl p-6 overflow-y-auto z-10 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="font-black text-base text-slate-900">
                  فیلترهای جستجو
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterDrawerOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Category Dropdown (Mobile) */}
              <div className="space-y-2">
                <label htmlFor="mobile-category-select" className="text-xs font-bold text-slate-700 block">
                  رشته و شاخه تخصصی
                </label>
                <select
                  id="mobile-category-select"
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setSelectedSubcategory("");
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 text-slate-800">
                  <option value="all">همه تخصص‌ها ({toPersianDigits(doctorsList.length)})</option>
                  {DOCTOR_CATEGORIES.map((cat) => {
                    const count = doctorsList.filter((d) => d.category === cat.id).length;
                    return (
                      <option key={cat.id} value={cat.id}>
                        {cat.title} ({toPersianDigits(count)})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Status Toggles */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  وضعیت حضور
                </label>
                <label className="flex items-center justify-between p-2 rounded-xl border border-slate-100 text-xs">
                  <span>پزشکان آنلاین</span>
                  <input
                    type="checkbox"
                    checked={onlyOnline}
                    onChange={(e) => setOnlyOnline(e.target.checked)}
                  />
                </label>
                <label className="flex items-center justify-between p-2 rounded-xl border border-slate-100 text-xs">
                  <span>نوبت امروز</span>
                  <input
                    type="checkbox"
                    checked={onlyAvailableToday}
                    onChange={(e) => setOnlyAvailableToday(e.target.checked)}
                  />
                </label>
              </div>

              {/* Consultation Type */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  نوع مشاوره
                </label>
                <select
                  value={consultationType}
                  onChange={(e) => setConsultationType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold">
                  <option value="all">همه</option>
                  <option value="video">تصویری</option>
                  <option value="phone">تلفنی</option>
                  <option value="in_person">حضوری</option>
                </select>
              </div>

              {/* Reset */}
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-full py-2.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold">
                پاکسازی تمام فیلترها
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterDrawerOpen(false)}
              className="w-full py-3 rounded-xl bg-teal-800 text-white font-bold text-xs mt-6">
              مشاهده نتایج ({toPersianDigits(filteredDoctors.length)})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 7. COMPACT, SPACIOUS & ACCESSIBLE DOCTOR CARD COMPONENT
function DoctorCard({ doctor, formatToman, onQuickBook }) {
  const meta = SPECIALTY_META[doctor.category] || SPECIALTY_META["geriatrics"];

  return (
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
                e.target.src = (doctor.gender === 'female' || (doctor.avatar && doctor.avatar.includes('woman')))
                  ? `${import.meta.env.BASE_URL || '/'}doctors/woman1.png`
                  : `${import.meta.env.BASE_URL || '/'}doctors/man1.png`;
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
              {doctor.title || doctor.specialty}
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
              مشاوره موفق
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
            <span>مشاوره تصویری</span>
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
            <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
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
          onClick={onQuickBook}
          className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]">
          <Calendar className="w-4 h-4" />
          <span>دریافت نوبت مشاوره</span>
        </button>
      </div>
    </div>
  );
}
