"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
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
  History,
  ChevronUp,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toPersianDigits } from "@/src/utils/formatters";
import { api } from "@/src/services/apiClient";
import { getSession } from "@/src/utils/auth";
import { formatPersianDate } from "@/src/utils/jalaliDate";
import { IRAN_PHARMACOPOEIA } from "@/src/data/pharmacopoeia";

/**
 * Common Prescription Frequencies and Timings
 */
const FREQUENCY_OPTIONS = [
  "روزی یک عدد",
  "روزی ۲ عدد",
  "هر ۱۲ ساعت یک عدد",
  "هر ۸ ساعت یک عدد",
  "هر ۶ ساعت یک عدد",
  "شبانگاه قبل از خواب",
  "یک روز در میان",
  "در صورت بروز درد شدید",
];

const TIMING_OPTIONS = [
  "بعد از غذا",
  "قبل از غذا",
  "ناشتا (صبح ناشتا)",
  "همراه با وعده غذایی",
  "موقع خواب",
  "با معده خالی",
];

const DRUG_FORMS = [
  "قرص",
  "کپسول",
  "شربت",
  "قطره خوراکی",
  "آمپول",
  "پماد / ژل",
  "اسپری تنفسی",
];

/**
 * Helper to check allergy conflicts between a drug and patient allergies
 */
function checkDrugAllergyConflict(drug, patientAllergies) {
  if (
    !drug ||
    !patientAllergies ||
    !Array.isArray(patientAllergies) ||
    patientAllergies.length === 0
  ) {
    return null;
  }
  const drugFa = (drug.nameFa || "").toLowerCase();
  const drugEn = (drug.nameEn || "").toLowerCase();
  const tags = Array.isArray(drug.allergenTags)
    ? drug.allergenTags.map((t) => t.toLowerCase())
    : [];

  for (const allergy of patientAllergies) {
    const a = allergy.toLowerCase();

    // Penicillin / Beta-lactams
    if (
      a.includes("پنی‌سیلین") ||
      a.includes("بتا-لاکتام") ||
      a.includes("penicillin")
    ) {
      if (
        drugFa.includes("پنی‌سیلین") ||
        drugFa.includes("آموکسی") ||
        drugFa.includes("کلاو") ||
        drugFa.includes("سفکسیم") ||
        tags.includes("پنی‌سیلین") ||
        tags.includes("بتا-لاکتام") ||
        tags.includes("سفالوسپورین")
      ) {
        return allergy;
      }
    }

    // Sulfonamides
    if (
      a.includes("سولفونامید") ||
      a.includes("سولفا") ||
      a.includes("sulfonamide")
    ) {
      if (
        drugFa.includes("کوتریموکسازول") ||
        drugFa.includes("تیازید") ||
        drugFa.includes("سولفا") ||
        tags.includes("سولفونامیدها") ||
        tags.includes("سولفا")
      ) {
        return allergy;
      }
    }

    // Aspirin / Salicylates
    if (a.includes("آسپرین") || a.includes("asa") || a.includes("aspirin")) {
      if (
        drugFa.includes("آسپرین") ||
        drugEn.includes("aspirin") ||
        tags.includes("آسپرین") ||
        tags.includes("سالیسیلات")
      ) {
        return allergy;
      }
    }
  }

  return null;
}

export default function DoctorPrescriptionsPage() {
  const session = getSession();
  const doctorId = session?.doctorId || "doc-001";
  const doctorName = session?.name || "دکتر مریم رضایی";

  // 1. Patient Selection States
  const [patients, setPatients] = useState([]);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSearchQuery, setPatientSearchQuery] = useState("");
  const [isPatientComboboxOpen, setIsPatientComboboxOpen] = useState(false);
  const comboboxRef = useRef(null);

  // 2. Patient Prescriptions History State
  const [patientHistory, setPatientHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);

  // 3. Drug Search and Configuration States
  const [pharmacopoeia, setPharmacopoeia] = useState(IRAN_PHARMACOPOEIA || []);
  const [drugSearchQuery, setDrugSearchQuery] = useState("");
  const [isDrugSearchOpen, setIsDrugSearchOpen] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState(null);

  // Drug Config Form
  const [drugForm, setDrugForm] = useState("قرص");
  const [frequency, setFrequency] = useState("روزی یک عدد");
  const [timing, setTiming] = useState("بعد از غذا");
  const [quantity, setQuantity] = useState(30);
  const [patientNote, setPatientNote] = useState("");
  const [diagnosisNotes, setDiagnosisNotes] = useState("");

  // 4. Active Prescription List (Cart) — Starts clean & empty on fresh load
  const [prescriptionItems, setPrescriptionItems] = useState([]);

  // 5. Submission States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [submissionError, setSubmissionError] = useState(null);

  // Load patients and pharmacopoeia from API on mount
  useEffect(() => {
    setIsLoadingPatients(true);
    api
      .get("/doctor/patients")
      .then((res) => {
        if (
          res.success &&
          Array.isArray(res.patients) &&
          res.patients.length > 0
        ) {
          setPatients(res.patients);
          setSelectedPatient(res.patients[0]);
        }
      })
      .catch((err) => console.error("Failed to load doctor patients:", err))
      .finally(() => setIsLoadingPatients(false));

    api
      .get("/doctor/pharmacopoeia")
      .then((res) => {
        if (res.success && Array.isArray(res.drugs) && res.drugs.length > 0) {
          setPharmacopoeia(res.drugs);
        }
      })
      .catch(() => {});
  }, []);

  // Listen for reset events from header action button
  useEffect(() => {
    const handleNewPrescription = () => {
      setPrescriptionItems([]);
      setSelectedDrug(null);
      setDrugSearchQuery("");
      setIsSubmitted(false);
      setTrackingCode("");
      setSubmissionError(null);
      setDiagnosisNotes("");
    };

    window.addEventListener("panah-new-prescription", handleNewPrescription);
    return () =>
      window.removeEventListener(
        "panah-new-prescription",
        handleNewPrescription,
      );
  }, []);

  // Load prescription history whenever active patient changes
  useEffect(() => {
    if (!selectedPatient) return;
    setIsLoadingHistory(true);
    api
      .get(`/doctor/prescriptions?patientId=${selectedPatient.id}`)
      .then((res) => {
        if (res.success && Array.isArray(res.prescriptions)) {
          setPatientHistory(res.prescriptions);
        } else {
          setPatientHistory([]);
        }
      })
      .catch(() => setPatientHistory([]))
      .finally(() => setIsLoadingHistory(false));
  }, [selectedPatient?.id]);

  // Click outside listener for patient combobox
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (comboboxRef.current && !comboboxRef.current.contains(e.target)) {
        setIsPatientComboboxOpen(false);
      }
    };
    if (isPatientComboboxOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isPatientComboboxOpen]);

  // Filtered patients for searchable combobox
  const filteredPatients = useMemo(() => {
    if (!patientSearchQuery.trim()) return patients;
    const q = patientSearchQuery.trim().toLowerCase();
    return patients.filter((p) => {
      const nameMatch = p.name?.toLowerCase().includes(q);
      const phoneMatch = p.phone?.includes(q);
      const codeMatch =
        p.nationalId?.includes(q) || p.nationalCode?.includes(q);
      const idMatch = p.id?.toLowerCase().includes(q);
      return nameMatch || phoneMatch || codeMatch || idMatch;
    });
  }, [patients, patientSearchQuery]);

  // Filtered drugs for pharmacopoeia search
  const filteredDrugs = useMemo(() => {
    if (!drugSearchQuery.trim()) return pharmacopoeia.slice(0, 7);
    const q = drugSearchQuery.trim().toLowerCase();
    return pharmacopoeia.filter(
      (d) =>
        d.nameFa?.toLowerCase().includes(q) ||
        d.nameEn?.toLowerCase().includes(q) ||
        d.category?.toLowerCase().includes(q),
    );
  }, [pharmacopoeia, drugSearchQuery]);

  // Check allergy warning for currently selected drug
  const selectedDrugAllergyWarning = useMemo(() => {
    if (!selectedDrug || !selectedPatient) return null;
    return checkDrugAllergyConflict(selectedDrug, selectedPatient.allergies);
  }, [selectedDrug, selectedPatient]);

  // Check allergy warnings for all items in the prescription cart
  const cartAllergyWarnings = useMemo(() => {
    if (!selectedPatient || prescriptionItems.length === 0) return [];
    const warnings = [];
    for (const item of prescriptionItems) {
      const conflict = checkDrugAllergyConflict(
        item,
        selectedPatient.allergies,
      );
      if (conflict) {
        warnings.push({ item, allergy: conflict });
      }
    }
    return warnings;
  }, [selectedPatient, prescriptionItems]);

  // Handle drug selection from autocomplete
  const handleSelectDrug = (drug) => {
    setSelectedDrug(drug);
    setDrugForm(drug.defaultForm || "قرص");
    setFrequency(drug.defaultFrequency || "روزی یک عدد");
    setTiming(drug.defaultTiming || "بعد از غذا");
    setQuantity(drug.defaultQuantity || 30);
    setPatientNote(drug.instructions || "");
    setDrugSearchQuery("");
    setIsDrugSearchOpen(false);
  };

  // Add drug to active prescription
  const handleAddToPrescription = (e) => {
    e.preventDefault();
    if (!selectedDrug) return;

    const newItem = {
      id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      drugId: selectedDrug.id,
      nameFa: selectedDrug.nameFa,
      nameEn: selectedDrug.nameEn,
      dosage: selectedDrug.dosage,
      allergenTags: selectedDrug.allergenTags || [],
      form: drugForm,
      frequency,
      timing,
      quantity: Number(quantity) || 1,
      note: patientNote,
      addedAt: "هم‌اکنون",
    };

    setPrescriptionItems((prev) => [newItem, ...prev]);
    setSelectedDrug(null);
    setDrugSearchQuery("");
    setPatientNote("");
  };

  // Remove drug from prescription
  const handleRemoveItem = (itemId) => {
    setPrescriptionItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  // Submit prescription to SQLite API
  const handleSubmitPrescription = async () => {
    if (prescriptionItems.length === 0 || !selectedPatient) return;
    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const res = await api.post("/doctor/prescriptions", {
        doctorId,
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        patientNationalId: selectedPatient.nationalId,
        items: prescriptionItems,
        diagnosis: diagnosisNotes.trim() || "مشاوره تخصصی و پایش دارویی سالمند",
        notes: diagnosisNotes.trim() || null,
      });

      if (!res.success) {
        setSubmissionError(res.error || "خطا در ثبت نسخه در سرور.");
        setIsSubmitting(false);
        return;
      }

      setTrackingCode(
        res.prescription?.trackingCode ||
          `EP-${Math.floor(100000 + Math.random() * 900000)}`,
      );
      setIsSubmitted(true);

      // Refresh patient's history list
      api
        .get(`/doctor/prescriptions?patientId=${selectedPatient.id}`)
        .then((histRes) => {
          if (histRes.success && Array.isArray(histRes.prescriptions)) {
            setPatientHistory(histRes.prescriptions);
          }
        })
        .catch(() => {});
    } catch (err) {
      setSubmissionError(
        err.message || "خطا در برقراری ارتباط با پایگاه داده.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="space-y-6 font-rokh text-slate-900 select-none pb-12"
      dir="rtl">
      {/* 1. Page Header & Patient Searchable Combobox */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-800 text-xs font-bold mb-1">
            <Sparkles className="w-4 h-4 text-teal-600" />
            <span>سامانه هوشمند نسخه‌نویسی الکترونیک پناه </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            نسخه‌نویسی الکترونیک و استعلام آنلاین
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            استعلام آنلاین سوابق دارویی، کنترل حساسیت‌های متقاطع و ارسال به
            درگاه سلامت
          </p>
        </div>

        {/* Searchable Patient Combobox */}
        <div
          className="relative self-stretch sm:self-auto min-w-[280px] sm:min-w-[340px]"
          ref={comboboxRef}>
          <div
            onClick={() => setIsPatientComboboxOpen(!isPatientComboboxOpen)}
            className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200 shadow-2xs hover:border-teal-600 transition-colors cursor-pointer">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center shrink-0 border border-teal-100">
                <User className="w-4 h-4 text-teal-700" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-slate-400 font-bold">
                  بیمار فعال:
                </div>
                <div className="text-xs font-black text-slate-900 truncate">
                  {selectedPatient ? (
                    <span>
                      {selectedPatient.name} (
                      {toPersianDigits(selectedPatient.age)} ساله)
                    </span>
                  ) : (
                    <span className="text-slate-400 font-normal">
                      در حال بارگذاری بیماران...
                    </span>
                  )}
                </div>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform ${isPatientComboboxOpen ? "rotate-180" : ""}`}
            />
          </div>

          {/* Combobox Dropdown Menu */}
          {isPatientComboboxOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 z-40 space-y-2 animate-in fade-in zoom-in-95 duration-100">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3" />
                <input
                  type="text"
                  value={patientSearchQuery}
                  onChange={(e) => setPatientSearchQuery(e.target.value)}
                  placeholder="جستجو با کد ملی، نام یا شماره تماس..."
                  className="w-full h-9 pr-9 pl-3 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-600 font-medium text-slate-900"
                  autoFocus
                />
              </div>

              <div className="max-h-56 overflow-y-auto space-y-1 divide-y divide-slate-50">
                {isLoadingPatients ? (
                  <div className="p-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                    <span>در حال فراخوانی پایگاه داده بیماران...</span>
                  </div>
                ) : filteredPatients.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    بیماری با این کد ملی یا نام در دیتابیس یافت نشد.
                  </div>
                ) : (
                  filteredPatients.map((p) => {
                    const isSelected = selectedPatient?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSelectedPatient(p);
                          setIsPatientComboboxOpen(false);
                          setIsSubmitted(false);
                        }}
                        className={`p-2.5 rounded-xl text-xs flex items-center justify-between cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-teal-50 text-teal-900 font-black"
                            : "hover:bg-slate-50 text-slate-700"
                        }`}>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{p.name}</span>
                            <span className="text-[10px] text-slate-400">
                              ({toPersianDigits(p.age)} ساله)
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                            کد ملی: {p.nationalId || "ثبت نشده"}
                          </div>
                        </div>

                        {isSelected && (
                          <Check className="w-4 h-4 text-teal-700" />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Patient Summary Header Card */}
      {selectedPatient && (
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
                    {selectedPatient.name}
                  </h3>
                  <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200/60">
                    {selectedPatient.gender || "ثبت نشده"} •{" "}
                    {toPersianDigits(selectedPatient.age)} ساله
                  </span>
                  <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-100">
                    وزن:{" "}
                    {selectedPatient.weight
                      ? `${toPersianDigits(selectedPatient.weight)} کیلوگرم`
                      : "ثبت نشده"}
                  </span>
                  <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200/60">
                    گروه خون: {selectedPatient.bloodType || "ثبت نشده"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1.5 font-medium">
                  <span>
                    کد ملی:{" "}
                    <strong className="font-mono text-slate-700">
                      {selectedPatient.nationalId || "ثبت نشده"}
                    </strong>
                  </span>
                  <span>•</span>
                  <span>
                    شماره پرونده:{" "}
                    <strong className="font-mono text-slate-700">
                      {selectedPatient.id}
                    </strong>
                  </span>
                  <span>•</span>
                  <span>
                    وضعیت بیمه:{" "}
                    <strong className="text-slate-700">
                      {selectedPatient.insurance || "ثبت نشده"}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Allergy Status Badge */}
            <div className="w-full lg:w-auto">
              {selectedPatient.allergies &&
              selectedPatient.allergies.length > 0 ? (
                <div className="p-3 sm:px-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-rose-800 flex items-center gap-1.5">
                      <span>هشدار حساسیت دارویی ثبت‌شده:</span>
                    </div>
                    <div className="text-xs text-rose-700 font-bold mt-0.5">
                      {selectedPatient.allergies.join(" ، ")}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 sm:px-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div className="text-xs font-bold text-emerald-800">
                    حساسیت دارویی شناخته‌شده ثبت نشده است
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Chronic Conditions & History Toggle */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-400 font-medium">
                بیماری‌های زمینه‌ای:
              </span>
              {selectedPatient.chronicConditions &&
              selectedPatient.chronicConditions.length > 0 ? (
                selectedPatient.chronicConditions.map((disease, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-xl bg-slate-50 text-slate-700 font-semibold border border-slate-200/70">
                    {disease}
                  </span>
                ))
              ) : (
                <span className="text-slate-400 italic">
                  موردی ثبت نشده است
                </span>
              )}
            </div>

            {/* Previous Prescriptions History Button */}
            <button
              type="button"
              onClick={() => setShowHistoryDrawer(!showHistoryDrawer)}
              className="text-xs font-bold text-teal-800 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-xl border border-teal-200/80 flex items-center gap-1.5 transition-colors cursor-pointer">
              <History className="w-3.5 h-3.5 text-teal-700" />
              <span>
                سوابق نسخه‌های قبلی ({toPersianDigits(patientHistory.length)})
              </span>
              {showHistoryDrawer ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Past Prescriptions Dropdown Drawer */}
          {showHistoryDrawer && (
            <div className="pt-3 border-t border-slate-100 space-y-2 animate-in fade-in duration-150">
              <div className="text-xs font-black text-slate-800 mb-2">
                سوابق نسخه‌های الکترونیک ثبت‌شده برای {selectedPatient.name}:
              </div>
              {isLoadingHistory ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  در حال دریافت سوابق...
                </div>
              ) : patientHistory.length === 0 ? (
                <div className="p-4 rounded-2xl bg-slate-50 text-center text-xs text-slate-400 border border-slate-100">
                  تاکنون هیچ نسخه‌ای برای این بیمار ثبت نشده است.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {patientHistory.map((rx) => (
                    <div
                      key={rx.id}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">
                            کد رهگیری:
                          </span>
                          <span className="font-mono font-black text-teal-800">
                            {rx.trackingCode}
                          </span>
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold">
                            ثبت قطعی
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          تشخیص: {rx.diagnosis || "پایش سلامت"} •{" "}
                          {formatPersianDate(
                            rx.createdAt?.slice(0, 10),
                            "full",
                          )}
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-600 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                        {toPersianDigits(rx.items?.length || 0)} قلم داروی
                        تجویزی
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cart-level Critical Allergy Warning */}
      {cartAllergyWarnings.length > 0 && (
        <div className="p-4 rounded-3xl bg-rose-50 border-2 border-rose-300 text-rose-900 space-y-1 animate-pulse">
          <div className="flex items-center gap-2 font-black text-sm text-rose-800">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>هشدار بحرانی تداخل حساسیت در اقلام نسخه جاری!</span>
          </div>
          <div className="text-xs text-rose-700 leading-relaxed pr-7">
            {cartAllergyWarnings.map((w, idx) => (
              <div key={idx}>
                • داروی <strong>«{w.item.nameFa}»</strong> با حساسیت ثبت‌شده
                بیمار (<strong>{w.allergy}</strong>) تداخل مستقیم دارد!
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Two-Column Layout: Drug Search & Active Prescription Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Column: Drug Search & Configuration Form (7 cols on lg) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <Pill className="w-4 h-4 text-teal-700" />
              </div>
              <h3 className="text-base font-black text-slate-900">
                افزودن داروی جدید به نسخه
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              فارماکوپه دارویی ایران ({toPersianDigits(pharmacopoeia.length)}{" "}
              دارو)
            </span>
          </div>

          {/* Smart Drug Search Bar with Autocomplete */}
          <div className="relative">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              جستجوی نام ژنریک، برند تجاری یا رسته درمانی:
            </label>
            <div className="relative flex items-center bg-slate-50 rounded-2xl border border-slate-200 focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/10 transition-all">
              <Search className="w-5 h-5 text-slate-400 mr-3.5 shrink-0" />
              <input
                type="text"
                value={drugSearchQuery}
                onChange={(e) => {
                  setDrugSearchQuery(e.target.value);
                  setIsDrugSearchOpen(true);
                }}
                onFocus={() => setIsDrugSearchOpen(true)}
                placeholder="مثلاً: متفورمین، لوزارتان، کو-آموکسی‌کلاو، آسپرین..."
                className="w-full h-12 bg-transparent text-xs sm:text-sm font-medium text-slate-900 px-3 focus:outline-none"
              />
              {drugSearchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setDrugSearchQuery("");
                    setIsDrugSearchOpen(false);
                  }}
                  className="px-3 text-xs text-slate-400 hover:text-slate-600 cursor-pointer">
                  پاک کردن
                </button>
              )}
            </div>

            {/* Autocomplete Dropdown Menu */}
            {isDrugSearchOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setIsDrugSearchOpen(false)}
                />
                <div className="absolute top-full inset-x-0 mt-1.5 bg-white rounded-2xl border border-slate-200 shadow-xl z-30 overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100 animate-in fade-in duration-150">
                  <div className="p-2.5 bg-slate-50/80 text-[11px] font-bold text-slate-500 flex items-center justify-between">
                    <span>
                      نتایج پیشنهادی فارماکوپه (
                      {toPersianDigits(filteredDrugs.length)} مورد)
                    </span>
                    <span>جهت انتخاب کلیک فرمایید</span>
                  </div>

                  {filteredDrugs.length > 0 ? (
                    filteredDrugs.map((drug) => {
                      const isAllergic = checkDrugAllergyConflict(
                        drug,
                        selectedPatient?.allergies,
                      );
                      return (
                        <div
                          key={drug.id}
                          onClick={() => handleSelectDrug(drug)}
                          className={`p-3 hover:bg-teal-50/60 cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                            selectedDrug?.id === drug.id ? "bg-teal-50" : ""
                          }`}>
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
                      دارویی با این نام در فارماکوپه یافت نشد.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Selected Drug Banner & Allergy Warning */}
          {selectedDrug ? (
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

              {/* Real-time Allergy Conflict Warning Banner */}
              {selectedDrugAllergyWarning && (
                <div className="p-3 bg-rose-100/90 rounded-xl border border-rose-300 text-rose-800 text-xs font-bold flex items-center gap-2 animate-pulse">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
                  <span>
                    توجه جدی: این دارو با سابقه حساسیت ثبت‌شده بیمار (
                    {selectedDrugAllergyWarning}) تداخل دارد!
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
              جهت تنظیم دستور مصرف و مقدار تجویزی، ابتدا داروی مورد نظر را از
              کادر جستجوی بالا انتخاب نمایید.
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
                  className="w-full h-11 px-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-teal-600">
                  {DRUG_FORMS.map((form) => (
                    <option key={form} value={form}>
                      {form}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity / تعداد تجویزی */}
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
                            ? "bg-teal-700 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}>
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
                  className="w-full h-11 px-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-teal-600 font-mono"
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
                        ? "bg-teal-700 text-white shadow-2xs"
                        : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80"
                    }`}>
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
                        ? "bg-emerald-700 text-white shadow-2xs"
                        : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80"
                    }`}>
                    {timeOption}
                  </button>
                ))}
              </div>
            </div>

            {/* Patient Note */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                توضیحات و هشدارهای اختصاصی برای بیمار:
              </label>
              <input
                type="text"
                value={patientNote}
                onChange={(e) => setPatientNote(e.target.value)}
                placeholder="مثلاً: با یک لیوان آب کامل میل شود، در صورت سرگیجه دوز کاهش یابد..."
                className="w-full h-11 px-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-600"
              />
            </div>

            {/* Action: Add to Prescription Button */}
            <button
              type="submit"
              disabled={!selectedDrug}
              className={`w-full h-12 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-2xs ${
                selectedDrug
                  ? "bg-teal-800 hover:bg-teal-900 text-white cursor-pointer active:scale-[0.99]"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
              }`}>
              <Plus className="w-5 h-5" />
              <span>افزودن این دارو به اقلام نسخه جاری</span>
            </button>
          </form>
        </div>

        {/* Left Column: Active Prescription List / Cart (5 cols on lg) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <FileText className="w-4 h-4 text-emerald-700" />
              </div>
              <h3 className="text-base font-black text-slate-900">
                اقلام نسخه جاری ({toPersianDigits(prescriptionItems.length)})
              </h3>
            </div>

            {prescriptionItems.length > 0 && (
              <button
                type="button"
                onClick={() => setPrescriptionItems([])}
                className="text-xs text-slate-400 hover:text-rose-600 font-bold transition-colors cursor-pointer">
                پاک‌سازی همه
              </button>
            )}
          </div>

          {/* Active Drugs List */}
          <div className="space-y-3 min-h-[260px]">
            {prescriptionItems.length > 0 ? (
              prescriptionItems.map((item, idx) => {
                const hasAllergy = checkDrugAllergyConflict(
                  item,
                  selectedPatient?.allergies,
                );
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl border space-y-2 transition-colors ${
                      hasAllergy
                        ? "bg-rose-50/70 border-rose-300 ring-1 ring-rose-400"
                        : "bg-slate-50/80 border-slate-200/80 hover:bg-slate-50"
                    }`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-lg text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            hasAllergy ? "bg-rose-600" : "bg-teal-700"
                          }`}>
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
                          {hasAllergy && (
                            <div className="text-[11px] font-bold text-rose-700 flex items-center gap-1 mt-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span>تداخل با سابقه حساسیت بیمار!</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-2 rounded-xl text-rose-400 hover:text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                        title="حذف از نسخه">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200/70">
                      <span className="text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md">
                        {item.frequency}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-700">{item.timing}</span>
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
                );
              })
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
                    از ستون روبرو داروی مورد نظر را جستجو و پس از تنظیم فواصل
                    مصرف، به نسخه اضافه کنید.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Diagnosis & Clinical Notes Input */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700">
              تشخیص بالینی و توصیه‌های پزشک:
            </label>
            <input
              type="text"
              value={diagnosisNotes}
              onChange={(e) => setDiagnosisNotes(e.target.value)}
              placeholder="مثلاً: کنترل فشار خون اولیه و بازبینی قند ناشتا..."
              className="w-full h-11 px-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-600"
            />
          </div>

          {/* Submission Error Alert */}
          {submissionError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{submissionError}</span>
            </div>
          )}

          {/* Final Action Button: Submit to SQLite API */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <button
              type="button"
              disabled={prescriptionItems.length === 0 || isSubmitting}
              onClick={handleSubmitPrescription}
              className={`w-full h-14 rounded-2xl font-black text-sm flex items-center justify-center gap-2.5 transition-all shadow-md ${
                prescriptionItems.length > 0
                  ? "bg-teal-800 hover:bg-teal-900 text-white cursor-pointer active:scale-[0.99] shadow-teal-950/10"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>در حال ثبت نسخه در دیتابیس و صدور کد رهگیری...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>ثبت و ارسال نهایی نسخه الکترونیک</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              با فشردن این دکمه، نسخه به صورت الکترونیک در دیتابیس ثبت شده و کد
              رهگیری اختصاصی تولید می‌گردد.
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
                نسخه الکترونیک با موفقیت ثبت شد
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                نسخه مربوط به{" "}
                <strong className="text-slate-800">
                  {selectedPatient?.name}
                </strong>{" "}
                در پایگاه داده ذخیره گردید و آماده ارائه به داروخانه است.
              </p>
            </div>

            {/* Tracking Code Card */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1.5">
              <span className="text-[11px] text-slate-500 font-bold">
                کد پیگیری نسخه الکترونیک (EP-Code):
              </span>
              <div className="text-2xl font-black font-mono text-teal-800 tracking-wider">
                {trackingCode}
              </div>
              <span className="text-[10px] text-emerald-700 font-bold block">
                تایید شده و ثبت در پرونده الکترونیک سلامت پناه
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600 bg-teal-50/50 p-3.5 rounded-2xl border border-teal-100">
              <div className="flex items-center justify-between font-bold">
                <span>تعداد اقلام ثبت‌شده:</span>
                <span>
                  {toPersianDigits(prescriptionItems.length)} قلم دارو
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>پزشک معالج:</span>
                <span>{doctorName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>کد ملی بیمار:</span>
                <span className="font-mono">
                  {selectedPatient?.nationalId || "ثبت نشده"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>تاریخ و ساعت ثبت:</span>
                <span>
                  هم‌اکنون (
                  {formatPersianDate(
                    new Date().toISOString().slice(0, 10),
                    "full",
                  )}
                  )
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
                <Printer className="w-4 h-4" />
                <span>چاپ نسخه کاغذی</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setPrescriptionItems([]);
                  setSelectedDrug(null);
                  setDiagnosisNotes("");
                }}
                className="flex-1 h-12 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md">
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
