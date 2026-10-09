"use client";

import React, { useState, useMemo } from 'react';
import {
  Search,
  Pill,
  Plus,
  Trash2,
  Send,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Calendar,
  User,
  ShieldCheck,
  FileText,
  Sparkles,
  Info,
  ChevronDown,
  Printer,
  RotateCcw,
  Check,
  Activity,
  HeartPulse,
} from 'lucide-react';
import { toPersianDigits } from '@/src/utils/formatters';

/**
 * Mock Comprehensive Drug Database for Geriatric & General Telemedicine
 */
const MOCK_DRUG_DATABASE = [
  {
    id: 'drug-01',
    nameFa: 'متفورمین',
    nameEn: 'Metformin',
    dosage: '۵۰۰ میلی‌گرم',
    defaultForm: 'قرص',
    category: 'کنترل قند خون و دیابت',
    defaultFrequency: 'روزی ۲ عدد',
    defaultTiming: 'همراه با غذا',
    defaultQuantity: 60,
    instructions: 'همراه یا بلافاصله پس از غذا با یک لیوان آب میل شود.',
  },
  {
    id: 'drug-02',
    nameFa: 'لوزارتان پتاسیم',
    nameEn: 'Losartan Potassium',
    dosage: '۲۵ میلی‌گرم',
    defaultForm: 'قرص',
    category: 'کنترل فشار خون و کلیه',
    defaultFrequency: 'روزی یک عدد',
    defaultTiming: 'بعد از غذا',
    defaultQuantity: 30,
    instructions: 'صبح‌ها بعد از صبحانه، مصرف منظم در ساعت مشخص.',
  },
  {
    id: 'drug-03',
    nameFa: 'آتورواستاتین',
    nameEn: 'Atorvastatin',
    dosage: '۲۰ میلی‌گرم',
    defaultForm: 'قرص',
    category: 'کاهنده چربی خون و پلاک عروق',
    defaultFrequency: 'شبانگاه قبل از خواب',
    defaultTiming: 'بعد از غذا',
    defaultQuantity: 30,
    instructions: 'شب‌ها قبل از خواب میل شود.',
  },
  {
    id: 'drug-04',
    nameFa: 'آسپرین پروتکت',
    nameEn: 'Aspirin Protect (ASA)',
    dosage: '۸۰ میلی‌گرم',
    defaultForm: 'قرص روکش‌دار',
    category: 'ضد تجمع پلاکت و سلامت قلب',
    defaultFrequency: 'روزی یک عدد',
    defaultTiming: 'بعد از غذا',
    defaultQuantity: 30,
    instructions: 'همراه با ناهار با آب فراوان، جویده نشود.',
  },
  {
    id: 'drug-05',
    nameFa: 'پنتوپرازول',
    nameEn: 'Pantoprazole',
    dosage: '۴۰ میلی‌گرم',
    defaultForm: 'قرص',
    category: 'مهارکننده اسید معده و رفلاکس',
    defaultFrequency: 'روزی یک عدد',
    defaultTiming: 'ناشتا (صبح ناشتا)',
    defaultQuantity: 30,
    instructions: 'نیم ساعت پیش از صبحانه ناشتا با آب کامل میل شود.',
  },
  {
    id: 'drug-06',
    nameFa: 'آملودیپین',
    nameEn: 'Amlodipine',
    dosage: '۵ میلی‌گرم',
    defaultForm: 'قرص',
    category: 'کنترل فشار خون',
    defaultFrequency: 'روزی یک عدد',
    defaultTiming: 'بعد از غذا',
    defaultQuantity: 30,
    instructions: 'عصرها در ساعت مشخص جهت پایش فشار خون.',
  },
  {
    id: 'drug-07',
    nameFa: 'گاباپنتین',
    nameEn: 'Gabapentin',
    dosage: '۱۰۰ میلی‌گرم',
    defaultForm: 'کپسول',
    category: 'تسکین دردهای نوروپاتیک و اعصاب',
    defaultFrequency: 'شبانگاه قبل از خواب',
    defaultTiming: 'بعد از غذا',
    defaultQuantity: 30,
    instructions: 'شروع با دوز شبانه برای جلوگیری از گیجی صبحگاهی.',
  },
  {
    id: 'drug-08',
    nameFa: 'لووتیروکسین سدیم',
    nameEn: 'Levothyroxine Sodium',
    dosage: '۵۰ میکروگرم',
    defaultForm: 'قرص',
    category: 'هورمون تیروئید',
    defaultFrequency: 'روزی یک عدد',
    defaultTiming: 'ناشتا (صبح ناشتا)',
    defaultQuantity: 50,
    instructions: 'دقیقاً نیم ساعت پیش از صبحانه با معده خالی.',
  },
  {
    id: 'drug-09',
    nameFa: 'کو-آموکسی‌کلاو',
    nameEn: 'Co-Amoxiclav',
    dosage: '۶۲۵ میلی‌گرم',
    defaultForm: 'قرص',
    category: 'آنتی‌بیوتیک پنی‌سیلینی (هشدار حساسیت)',
    defaultFrequency: 'هر ۸ ساعت یک عدد',
    defaultTiming: 'همراه با غذا',
    defaultQuantity: 20,
    isAllergenWarning: true,
    allergenNote: 'بیمار دارای حساسیت شدید به پنی‌سیلین است! مصرف ممنوع.',
    instructions: 'دوره درمان به طور کامل تکمیل شود.',
  },
  {
    id: 'drug-10',
    nameFa: 'استامینوفن کدئین',
    nameEn: 'Acetaminophen Codeine',
    dosage: '۳۰۰/۱۰ میلی‌گرم',
    defaultForm: 'قرص',
    category: 'تسکین درد حاد و تب',
    defaultFrequency: 'در صورت بروز درد شدید',
    defaultTiming: 'بعد از غذا',
    defaultQuantity: 20,
    instructions: 'فاصله مصرف حداقل ۶ ساعت، حداکثر ۳ عدد در روز.',
  },
];

/**
 * Common Prescription Frequencies and Timings
 */
const FREQUENCY_OPTIONS = [
  'روزی یک عدد',
  'روزی ۲ عدد',
  'هر ۱۲ ساعت یک عدد',
  'هر ۸ ساعت یک عدد',
  'هر ۶ ساعت یک عدد',
  'شبانگاه قبل از خواب',
  'یک روز در میان',
  'در صورت بروز درد شدید',
];

const TIMING_OPTIONS = [
  'بعد از غذا',
  'قبل از غذا',
  'ناشتا (صبح ناشتا)',
  'همراه با وعده غذایی',
  'موقع خواب',
  'با معده خالی',
];

const DRUG_FORMS = [
  'قرص',
  'کپسول',
  'شربت',
  'قطره خوراکی',
  'آمپول',
  'پماد / ژل',
  'اسپری تنفسی',
];

/**
 * Mock Patient Profiles
 */
const PATIENT_PROFILES = [
  {
    id: 'pt-001',
    name: 'حاج احمد رضایی',
    age: 74,
    gender: 'مرد',
    weight: 78,
    bloodType: 'O+',
    nationalId: '۰۰۵۸۲۹۱۷۴۳',
    insurance: 'بیمه سلامت ایرانیان • صندوق همگانی (فعال)',
    allergies: ['پنی‌سیلین و مشتقات بتا-لاکتام', 'سولفونامیدها'],
    chronicDiseases: ['فشار خون مزمن', 'دیابت نوع ۲', 'آرتروز زانو'],
  },
  {
    id: 'pt-002',
    name: 'زهرا سادات حسینی',
    age: 68,
    gender: 'زن',
    weight: 65,
    bloodType: 'A+',
    nationalId: '۰۰۱۲۹۴۸۵۷۱',
    insurance: 'تامین اجتماعی • بازنشسته (فعال)',
    allergies: ['آسپرین (احتمال خونریزی گوارشی)'],
    chronicDiseases: ['چربی خون بالا', 'پوکی استخوان'],
  },
];

export default function DoctorPrescriptionsPage() {
  const [selectedPatientIndex, setSelectedPatientIndex] = useState(0);
  const patient = PATIENT_PROFILES[selectedPatientIndex];

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState(MOCK_DRUG_DATABASE[0]);

  // Drug Configuration Form state
  const [drugForm, setDrugForm] = useState(MOCK_DRUG_DATABASE[0].defaultForm);
  const [frequency, setFrequency] = useState(MOCK_DRUG_DATABASE[0].defaultFrequency);
  const [timing, setTiming] = useState(MOCK_DRUG_DATABASE[0].defaultTiming);
  const [quantity, setQuantity] = useState(MOCK_DRUG_DATABASE[0].defaultQuantity);
  const [patientNote, setPatientNote] = useState(MOCK_DRUG_DATABASE[0].instructions);

  // Active Prescription List (Cart)
  const [prescriptionItems, setPrescriptionItems] = useState([
    {
      id: 'item-1',
      drugId: 'drug-02',
      nameFa: 'لوزارتان پتاسیم',
      nameEn: 'Losartan Potassium',
      dosage: '۲۵ میلی‌گرم',
      form: 'قرص',
      frequency: 'روزی یک عدد',
      timing: 'بعد از غذا',
      quantity: 30,
      note: 'صبح‌ها بعد از صبحانه، مصرف منظم در ساعت مشخص.',
      addedAt: '۱۰ دقیقه پیش',
    },
    {
      id: 'item-2',
      drugId: 'drug-01',
      nameFa: 'متفورمین',
      nameEn: 'Metformin',
      dosage: '۵۰۰ میلی‌گرم',
      form: 'قرص',
      frequency: 'روزی ۲ عدد',
      timing: 'همراه با غذا',
      quantity: 60,
      note: 'همراه با ناهار و شام با آب فراوان.',
      addedAt: 'هم‌اکنون',
    },
  ]);

  // Submission state
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [trackingCode, setTrackingCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filtered drug search results
  const filteredDrugs = useMemo(() => {
    if (!searchQuery.trim()) return MOCK_DRUG_DATABASE.slice(0, 6);
    const query = searchQuery.trim().toLowerCase();
    return MOCK_DRUG_DATABASE.filter(
      (d) =>
        d.nameFa.toLowerCase().includes(query) ||
        d.nameEn.toLowerCase().includes(query) ||
        d.category.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Handle selecting a drug from search
  const handleSelectDrug = (drug) => {
    setSelectedDrug(drug);
    setDrugForm(drug.defaultForm);
    setFrequency(drug.defaultFrequency);
    setTiming(drug.defaultTiming);
    setQuantity(drug.defaultQuantity);
    setPatientNote(drug.instructions || '');
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  // Add drug to active prescription
  const handleAddToPrescription = (e) => {
    e.preventDefault();
    if (!selectedDrug) return;

    const newItem = {
      id: `item-${Date.now()}`,
      drugId: selectedDrug.id,
      nameFa: selectedDrug.nameFa,
      nameEn: selectedDrug.nameEn,
      dosage: selectedDrug.dosage,
      form: drugForm,
      frequency,
      timing,
      quantity: Number(quantity) || 1,
      note: patientNote,
      addedAt: 'هم‌اکنون',
    };

    setPrescriptionItems((prev) => [newItem, ...prev]);

    // Optional quick reset for next drug search
    setSearchQuery('');
  };

  // Remove drug from prescription
  const handleRemoveItem = (itemId) => {
    setPrescriptionItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  // Final submission of prescription
  const handleSubmitPrescription = () => {
    if (prescriptionItems.length === 0) return;
    setIsSubmitting(true);
    setTimeout(() => {
      const generatedCode = `EP-${Math.floor(100000 + Math.random() * 900000)}`;
      setTrackingCode(generatedCode);
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 800);
  };

  // Check if selected drug triggers allergy warning
  const isAllergenAlert = useMemo(() => {
    if (!selectedDrug) return false;
    return Boolean(
      selectedDrug.isAllergenWarning ||
      (selectedDrug.nameFa.includes('پنی‌سیلین') && patient.allergies.some((a) => a.includes('پنی‌سیلین'))) ||
      (selectedDrug.nameFa.includes('آسپرین') && patient.allergies.some((a) => a.includes('آسپرین')))
    );
  }, [selectedDrug, patient]);

  return (
    <div className="space-y-6 font-rokh text-slate-900" dir="rtl">
      {/* 1. Page Header & Patient Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-800 text-xs font-bold mb-1">
            <Sparkles className="w-4 h-4 text-teal-600" />
            <span>سامانه ثبت نسخه الکترونیک هوشمند پناه</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            نسخه‌نویسی الکترونیک و ثبت دارویی
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            استعلام آنلاین سوابق دارویی، کنترل تداخلات ناخواسته و اتصال به سرور بیمه مرکزی
          </p>
        </div>

        {/* Patient Switcher */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs text-slate-500 px-2 font-medium">بیمار فعال:</span>
          <select
            value={selectedPatientIndex}
            onChange={(e) => {
              setSelectedPatientIndex(Number(e.target.value));
              setIsSubmitted(false);
            }}
            className="text-xs font-bold text-slate-800 bg-slate-50 hover:bg-slate-100 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-600 cursor-pointer"
          >
            {PATIENT_PROFILES.map((p, idx) => (
              <option key={p.id} value={idx}>
                {p.name} ({p.age} ساله)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Patient Summary Header Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          {/* Patient Basic Info */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center font-bold text-lg border border-teal-100 shrink-0 shadow-2xs">
              <User className="w-7 h-7 text-teal-700" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  {patient.name}
                </h3>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200/60">
                  {patient.gender} • {toPersianDigits(patient.age)} ساله
                </span>
                <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-100">
                  وزن: {toPersianDigits(patient.weight)} کیلوگرم
                </span>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200/60">
                  گروه خون: {patient.bloodType}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1.5 font-medium">
                <span>کد ملی: <strong className="font-mono text-slate-700">{patient.nationalId}</strong></span>
                <span>•</span>
                <span>وضعیت بیمه: <strong className="text-slate-700">{patient.insurance}</strong></span>
              </div>
            </div>
          </div>

          {/* Allergy Warning Badge */}
          <div className="w-full lg:w-auto">
            <div className="p-3 sm:px-4 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-black text-rose-800 flex items-center gap-1.5">
                  <span>هشدار حساسیت دارویی ثبت‌شده:</span>
                </div>
                <div className="text-xs text-rose-700 font-bold mt-0.5">
                  {patient.allergies.join(' ، ')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chronic Conditions Tags */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">بیماری‌های زمینه‌ای:</span>
          {patient.chronicDiseases.map((disease, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 rounded-xl bg-slate-50 text-slate-700 font-semibold border border-slate-200/70"
            >
              {disease}
            </span>
          ))}
          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 text-[11px] font-bold mr-auto flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>استعلام سوابق تامین اجتماعی تایید شد</span>
          </span>
        </div>
      </div>

      {/* 3. Two-Column Layout (Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Column: Drug Search & Configuration (7 cols on lg) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <Pill className="w-4 h-4" />
              </div>
              <h3 className="text-base font-black text-slate-900">
                افزودن داروی جدید به نسخه
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              بانک رسمی فارماکوپه ایران
            </span>
          </div>

          {/* Smart Drug Search Bar with Simulated Autocomplete Dropdown */}
          <div className="relative">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              جستجوی نام ژنریک، برند تجاری یا رسته درمانی:
            </label>
            <div className="relative flex items-center bg-slate-50 rounded-2xl border border-slate-200 focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/10 transition-all">
              <Search className="w-5 h-5 text-slate-400 mr-3.5 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder="مثلاً: متفورمین ۵۰۰، لوزارتان، آتورواستاتین یا Metformin..."
                className="w-full h-12 bg-transparent text-xs sm:text-sm font-medium text-slate-900 px-3 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchOpen(false);
                  }}
                  className="px-3 text-xs text-slate-400 hover:text-slate-600"
                >
                  پاک کردن
                </button>
              )}
            </div>

            {/* Autocomplete Dropdown Menu */}
            {isSearchOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setIsSearchOpen(false)}
                />
                <div className="absolute top-full inset-x-0 mt-1.5 bg-white rounded-2xl border border-slate-200 shadow-xl z-30 overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100 animate-in fade-in duration-150">
                  <div className="p-2.5 bg-slate-50/80 text-[11px] font-bold text-slate-500 flex items-center justify-between">
                    <span>نتایج پیشنهادی دارو ({filteredDrugs.length} مورد)</span>
                    <span>برای انتخاب کلیک فرمایید</span>
                  </div>

                  {filteredDrugs.length > 0 ? (
                    filteredDrugs.map((drug) => {
                      const isAllergic =
                        drug.isAllergenWarning ||
                        (drug.nameFa.includes('پنی‌سیلین') &&
                          patient.allergies.some((a) => a.includes('پنی‌سیلین')));

                      return (
                        <div
                          key={drug.id}
                          onClick={() => handleSelectDrug(drug)}
                          className={`p-3 hover:bg-teal-50/60 cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                            selectedDrug?.id === drug.id ? 'bg-teal-50' : ''
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-900">
                                {drug.nameFa}
                              </span>
                              <span className="text-xs font-mono text-slate-500">
                                {drug.dosage}
                              </span>
                              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                                {drug.defaultForm}
                              </span>
                              {isAllergic && (
                                <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" />
                                  هشدار حساسیت
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400">
                              {drug.nameEn} • {drug.category}
                            </div>
                          </div>

                          <div className="text-left shrink-0">
                            <span className="text-xs text-teal-800 font-bold bg-white px-2.5 py-1 rounded-lg border border-slate-200/80 shadow-2xs">
                              انتخاب دارو
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-6 text-center text-xs text-slate-500">
                      دارویی با این عنوان در بانک ثبت‌شده یافت نشد.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Selected Drug Banner */}
          {selectedDrug && (
            <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-xs">
                    <Pill className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-sm font-black text-slate-900">
                      داروی انتخابی: {selectedDrug.nameFa} {selectedDrug.dosage}
                    </span>
                    <span className="text-xs text-slate-500 mr-2 font-mono">
                      ({selectedDrug.nameEn})
                    </span>
                  </div>
                </div>
                <span className="text-xs text-teal-800 font-bold bg-white px-2.5 py-1 rounded-lg border border-teal-100">
                  {selectedDrug.category}
                </span>
              </div>

              {/* Severe Allergy Warning Banner if applicable */}
              {isAllergenAlert && (
                <div className="p-3 bg-rose-100/80 rounded-xl border border-rose-300 text-rose-800 text-xs font-bold flex items-center gap-2 animate-pulse">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
                  <span>
                    توجه جدی: این دارو یا ترکیبات آن با حساسیت ثبت‌شده بیمار ({patient.allergies.join(' ، ')}) تداخل دارد!
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Drug Configuration Form */}
          <form onSubmit={handleAddToPrescription} className="space-y-4 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Form / شکل دارویی */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  شکل دارویی:
                </label>
                <select
                  value={drugForm}
                  onChange={(e) => setDrugForm(e.target.value)}
                  className="w-full h-11 px-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                >
                  {DRUG_FORMS.map((form) => (
                    <option key={form} value={form}>
                      {form}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity / تعداد اقلام */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">
                    تعداد تجویزی:
                  </label>
                  <div className="flex items-center gap-1">
                    {[30, 60, 100].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setQuantity(val)}
                        className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition-colors cursor-pointer ${
                          quantity === val
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {toPersianDigits(val)}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                  className="w-full h-11 px-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                />
              </div>
            </div>

            {/* Frequency (دستور مصرف) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                فواصل و دستور مصرف (Frequency):
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FREQUENCY_OPTIONS.map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setFrequency(freq)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      frequency === freq
                        ? 'bg-teal-700 text-white shadow-2xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80'
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>

            {/* Timing (زمان مصرف نسبت به غذا) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                زمان‌بندی مصرف (Timing):
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TIMING_OPTIONS.map((timeOption) => (
                  <button
                    key={timeOption}
                    type="button"
                    onClick={() => setTiming(timeOption)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      timing === timeOption
                        ? 'bg-emerald-700 text-white shadow-2xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80'
                    }`}
                  >
                    {timeOption}
                  </button>
                ))}
              </div>
            </div>

            {/* Patient Note / توضیحات مصرف به بیمار */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                توضیحات و هشدارهای اختصاصی برای بیمار:
              </label>
              <input
                type="text"
                value={patientNote}
                onChange={(e) => setPatientNote(e.target.value)}
                placeholder="مثلاً: با آب فراوان میل شود، از قطع ناگهانی پرهیز گردد..."
                className="w-full h-11 px-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>

            {/* Action: Add to Prescription Button */}
            <button
              type="submit"
              className="w-full h-12 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs active:scale-[0.99]"
            >
              <Plus className="w-5 h-5" />
              <span>افزودن این دارو به سبد نسخه بیمار</span>
            </button>
          </form>
        </div>

        {/* Left Column: Active Prescription List / Cart (5 cols on lg) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  اقلام نسخه جاری ({toPersianDigits(prescriptionItems.length)})
                </h3>
              </div>
            </div>

            {prescriptionItems.length > 0 && (
              <button
                type="button"
                onClick={() => setPrescriptionItems([])}
                className="text-xs text-slate-400 hover:text-rose-600 font-bold transition-colors cursor-pointer"
              >
                پاک‌سازی همه
              </button>
            )}
          </div>

          {/* Active Drugs List */}
          <div className="space-y-3 min-h-[300px]">
            {prescriptionItems.length > 0 ? (
              prescriptionItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2 hover:bg-slate-50 transition-colors animate-in fade-in duration-150"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-teal-700 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-black text-slate-900">
                            {item.nameFa}
                          </h4>
                          <span className="text-xs font-mono text-slate-500">
                            {item.dosage}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {item.nameEn}
                        </div>
                      </div>
                    </div>

                    {/* Delete Item Button */}
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-2 rounded-xl text-rose-400 hover:text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                      title="حذف از نسخه"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Instructions strip */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200/70">
                    <span className="text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md">
                      {item.frequency}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-700">
                      {item.timing}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                      تعداد: {toPersianDigits(item.quantity)} {item.form}
                    </span>
                  </div>

                  {item.note && (
                    <div className="text-[11px] text-slate-500 italic pr-1">
                      نکته بیمار: {item.note}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-10 border-2 border-dashed border-slate-200 rounded-3xl text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Pill className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-700">
                    هنوز دارویی به نسخه اضافه نشده است
                  </p>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    از ستون سمت راست داروی مورد نظر را جستجو و پس از تنظیم فواصل مصرف، به نسخه اضافه کنید.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Interaction Check Banner */}
          {prescriptionItems.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-emerald-800 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>بررسی خودکار تداخلات: تداخل بحرانی ثبت نشد</span>
              </div>
              <span className="text-[11px] text-emerald-700 font-mono">
                {toPersianDigits(prescriptionItems.length)} قلم دارو
              </span>
            </div>
          )}

          {/* Final Action CTA Button */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <button
              type="button"
              disabled={prescriptionItems.length === 0 || isSubmitting}
              onClick={handleSubmitPrescription}
              className={`w-full h-14 rounded-2xl font-black text-sm flex items-center justify-center gap-2.5 transition-all shadow-md ${
                prescriptionItems.length > 0
                  ? 'bg-teal-800 hover:bg-teal-900 text-white cursor-pointer active:scale-[0.99] shadow-teal-950/10'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>در حال ارسال نسخه به سرور بیمه سلامت...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>ثبت نهایی و ارسال نسخه الکترونیک</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              با فشردن این دکمه، نسخه به صورت الکترونیک در سامانه بیمه سلامت ثبت شده و پیامک حاوی کد پیگیری به شماره موبایل بیمار ارسال خواهد شد.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Success Modal upon Final Submission */}
      {isSubmitted && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 border border-slate-100 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-100 shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-slate-900">
                نسخه الکترونیک با موفقیت ثبت و ارسال شد
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                نسخه مربوط به <strong className="text-slate-800">{patient.name}</strong> در سرور تامین سلامت ثبت گردید و پیامک آن برای شماره بیمار ارسال شد.
              </p>
            </div>

            {/* Tracking Code Card */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1.5">
              <span className="text-[11px] text-slate-500 font-bold">کد پیگیری نسخه الکترونیک (EP-Code):</span>
              <div className="text-2xl font-black font-mono text-teal-800 tracking-wider">
                {trackingCode}
              </div>
              <span className="text-[10px] text-emerald-700 font-bold block">
                تایید شده توسط سازمان بیمه سلامت ایران
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600 bg-teal-50/50 p-3.5 rounded-2xl border border-teal-100">
              <div className="flex items-center justify-between font-bold">
                <span>تعداد اقلام ثبت‌شده:</span>
                <span>{toPersianDigits(prescriptionItems.length)} قلم دارو</span>
              </div>
              <div className="flex items-center justify-between">
                <span>پزشک معالج:</span>
                <span>دکتر مریم رضایی (نظام پزشکی: ۴۴۲۹۱)</span>
              </div>
              <div className="flex items-center justify-between">
                <span>تاریخ و ساعت ثبت:</span>
                <span>امروز - ۱۴:۲۵</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="flex-1 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>چاپ نسخه کاغذی</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setPrescriptionItems([]);
                }}
                className="flex-1 h-12 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>ثبت نسخه جدید</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
