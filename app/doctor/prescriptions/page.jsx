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
  Microscope,
  Receipt,
  FileCheck,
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
 * Official Tamin Paraclinic Catalog with National Tariffs (v25.2)
 */
const TAMIN_PARACLINIC_SERVICES = [
  {
    srvCode: "069742-500",
    srvName: "آزمایش CBC شمارش کامل سلول‌های خون",
    srvType: "02",
    category: "آزمایشگاه تشخیص طبی",
    itemPrice: 950000,
    insurancePrice: 665000,
    patientAmount: 285000,
  },
  {
    srvCode: "018262-600",
    srvName: "آزمایش قند خون ناشتا (FBS)",
    srvType: "02",
    category: "آزمایشگاه تشخیص طبی",
    itemPrice: 420000,
    insurancePrice: 294000,
    patientAmount: 126000,
  },
  {
    srvCode: "002085-900",
    srvName: "پروفایل چربی کامل Lipid Profile (Chol, TG, HDL, LDL)",
    srvType: "02",
    category: "آزمایشگاه تشخیص طبی",
    itemPrice: 1400000,
    insurancePrice: 980000,
    patientAmount: 420000,
  },
  {
    srvCode: "030660-500",
    srvName: "ام‌آر‌آی مغز بدون تزریق (Brain MRI without contrast)",
    srvType: "06",
    category: "تصویربرداری ام‌آر‌آی",
    itemPrice: 8500000,
    insurancePrice: 5950000,
    patientAmount: 2550000,
  },
  {
    srvCode: "024110-300",
    srvName: "سی‌تی اسکن اسپیرال ریه (Thorax CT Scan)",
    srvType: "05",
    category: "تصویربرداری سی‌تی اسکن",
    itemPrice: 6200000,
    insurancePrice: 4340000,
    patientAmount: 1860000,
  },
  {
    srvCode: "011500-100",
    srvName: "سونوگرافی کامل شکم و لگن (Whole Abdomen & Pelvis US)",
    srvType: "03",
    category: "سونوگرافی و رادیولوژی",
    itemPrice: 4800000,
    insurancePrice: 3360000,
    patientAmount: 1440000,
  },
  {
    srvCode: "071220-400",
    srvName: "نوار قلب استراحت ۱۲ لیدی (Resting 12-Lead ECG)",
    srvType: "07",
    category: "خدمات بالینی قلب",
    itemPrice: 1200000,
    insurancePrice: 840000,
    patientAmount: 360000,
  },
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

  // Tamin Insurance Eligibility State
  const [taminEligibility, setTaminEligibility] = useState(null);
  const [isLoadingEligibility, setIsLoadingEligibility] = useState(false);

  // 2. Patient Prescriptions History State
  const [patientHistory, setPatientHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);

  // 3. Prescription Type Switcher ('drug' | 'paraclinic')
  const [prescriptionType, setPrescriptionType] = useState("drug");

  // 4. Drug Search and Configuration States
  const [pharmacopoeia, setPharmacopoeia] = useState(IRAN_PHARMACOPOEIA || []);
  const [drugSearchQuery, setDrugSearchQuery] = useState("");
  const [isDrugSearchOpen, setIsDrugSearchOpen] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState(null);

  // Drug Config Form (with SNOMED mappings)
  const [drugForm, setDrugForm] = useState("قرص");
  const [frequency, setFrequency] = useState("روزی یک عدد");
  const [timing, setTiming] = useState("بعد از غذا");
  const [quantity, setQuantity] = useState(30);
  const [patientNote, setPatientNote] = useState("");
  const [diagnosisNotes, setDiagnosisNotes] = useState("");

  // Paraclinic Config Form
  const [selectedParaclinic, setSelectedParaclinic] = useState(TAMIN_PARACLINIC_SERVICES[0]);
  const [paraclinicQty, setParaclinicQty] = useState(1);
  const [paraclinicComment, setParaclinicComment] = useState("");

  // 5. Active Prescription Items (Cart)
  const [prescriptionItems, setPrescriptionItems] = useState([]);

  // 6. Submission States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [headEprscId, setHeadEprscId] = useState("");
  const [financialSummary, setFinancialSummary] = useState(null);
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

  // Fetch Tamin Insurance Eligibility when selected patient changes
  useEffect(() => {
    if (!selectedPatient) {
      setTaminEligibility(null);
      return;
    }

    const rawCode = selectedPatient.nationalId || selectedPatient.nationalCode || "0045678912";
    const cleanCode = rawCode.replace(/[^0-9]/g, "") || "0045678912";

    setIsLoadingEligibility(true);
    api
      .get(`/tamin/patients/deserve-info/doc/10023456/${doctorId}/${cleanCode}`)
      .then((res) => {
        if (res && res.data && res.data.isDeserved) {
          setTaminEligibility(res.data);
        } else {
          setTaminEligibility(null);
        }
      })
      .catch(() => {
        setTaminEligibility(null);
      })
      .finally(() => {
        setIsLoadingEligibility(false);
      });
  }, [selectedPatient?.id, doctorId]);

  // Listen for reset events from header action button
  useEffect(() => {
    const handleNewPrescription = () => {
      setPrescriptionItems([]);
      setSelectedDrug(null);
      setDrugSearchQuery("");
      setIsSubmitted(false);
      setTrackingCode("");
      setHeadEprscId("");
      setFinancialSummary(null);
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
      if (!item.isParaclinic) {
        const conflict = checkDrugAllergyConflict(
          item,
          selectedPatient.allergies,
        );
        if (conflict) {
          warnings.push({ item, allergy: conflict });
        }
      }
    }
    return warnings;
  }, [selectedPatient, prescriptionItems]);

  // Financial calculations for cart items
  const cartTotals = useMemo(() => {
    let total = 0;
    let insurance = 0;
    let patient = 0;

    for (const item of prescriptionItems) {
      const qty = Number(item.quantity) || 1;
      const price = Number(item.itemPrice) || 450000;
      const isPrice =
        item.insurancePrice !== undefined
          ? Number(item.insurancePrice)
          : Math.round(price * 0.7);
      const ptPrice =
        item.patientAmount !== undefined
          ? Number(item.patientAmount)
          : price - isPrice;

      total += price * qty;
      insurance += isPrice * qty;
      patient += ptPrice * qty;
    }

    return { total, insurance, patient };
  }, [prescriptionItems]);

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
  const handleAddDrugToPrescription = (e) => {
    e.preventDefault();
    if (!selectedDrug) return;

    const basePrice = 450000;
    const isPrice = Math.round(basePrice * 0.7);
    const ptPrice = basePrice - isPrice;

    const newItem = {
      id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      drugId: selectedDrug.id,
      nameFa: selectedDrug.nameFa,
      nameEn: selectedDrug.nameEn,
      dosage: selectedDrug.dosage,
      allergenTags: selectedDrug.allergenTags || [],
      form: drugForm,
      formCode: "01",
      frequency,
      timing,
      quantity: Number(quantity) || 1,
      note: patientNote,
      isParaclinic: false,
      srvType: "01",
      srvCode: selectedDrug.id,
      itemPrice: basePrice,
      insurancePrice: isPrice,
      patientAmount: ptPrice,
      drugAmntId: "303",
      drugInstId: "201",
      doseCode: "101",
      methodUsageId: "1",
      icd10Code: "I10",
      addedAt: "هم‌اکنون",
    };

    setPrescriptionItems((prev) => [newItem, ...prev]);
    setSelectedDrug(null);
    setDrugSearchQuery("");
    setPatientNote("");
  };

  // Add paraclinic service to active prescription
  const handleAddParaclinicToPrescription = (e) => {
    e.preventDefault();
    if (!selectedParaclinic) return;

    const newItem = {
      id: `item-para-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      drugId: selectedParaclinic.srvCode,
      nameFa: selectedParaclinic.srvName,
      nameEn: selectedParaclinic.category,
      dosage: "خدمت پاراکلینیک",
      form: selectedParaclinic.category,
      formCode: "00",
      frequency: "تک‌نوبت طبق تجویز",
      timing: "مراجعه به مرکز تشخیصی",
      quantity: Number(paraclinicQty) || 1,
      note: paraclinicComment || "انجام آزمایش/تصویربرداری طبق پروتکل",
      isParaclinic: true,
      srvType: selectedParaclinic.srvType,
      srvCode: selectedParaclinic.srvCode,
      itemPrice: selectedParaclinic.itemPrice,
      insurancePrice: selectedParaclinic.insurancePrice,
      patientAmount: selectedParaclinic.patientAmount,
      icd10Code: "I10",
      addedAt: "هم‌اکنون",
    };

    setPrescriptionItems((prev) => [newItem, ...prev]);
    setParaclinicComment("");
  };

  // Remove item from prescription
  const handleRemoveItem = (itemId) => {
    setPrescriptionItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  // Submit prescription to Tamin & Panah Database
  const handleSubmitPrescription = async () => {
    if (prescriptionItems.length === 0 || !selectedPatient) return;
    setIsSubmitting(true);
    setSubmissionError(null);

    const nationalCode = (
      selectedPatient.nationalId ||
      selectedPatient.nationalCode ||
      "0045678912"
    ).replace(/[^0-9]/g, "") || "0045678912";

    const nameParts = (selectedPatient.name || "احمد رضایی").split(" ");
    const firstName = nameParts[0] || "احمد";
    const lastName = nameParts.slice(1).join(" ") || "رضایی";

    // Build official SendEpresc/v2 payload
    const taminPayload = {
      patient: {
        nationalCode,
        mobileNo: selectedPatient.phone || "09123456789",
        name: firstName,
        family: lastName,
      },
      prescDate: "14050823",
      expireDate: "14061229",
      docId: doctorId,
      docNationalCode: "0012345678",
      docMobileNo: "09122222222",
      docMdid: "84912",
      siamId: "10023456",
      prescType: prescriptionItems.some((i) => i.isParaclinic) ? 2 : 1,
      terminology: "SNOMED",
      noteDetailEprscs: prescriptionItems.map((item) => ({
        srvType: item.srvType || (item.isParaclinic ? "02" : "01"),
        srvCode: item.srvCode || item.drugId || "12345",
        srvName: item.nameFa,
        srvQty: Number(item.quantity) || 1,
        formCode: item.formCode || "01",
        drugAmntId: item.drugAmntId || "303",
        drugInstId: item.drugInstId || "201",
        doseCode: item.doseCode || "101",
        methodUsageId: item.methodUsageId || "1",
        icd10Code: item.icd10Code || "I10",
        itemPrice: item.itemPrice,
        insurancePrice: item.insurancePrice,
        patientAmount: item.patientAmount,
        comment: item.note || "",
      })),
      diagnosis: diagnosisNotes.trim() || "مشاوره تخصصی و پایش سلامت سالمند",
      notes: diagnosisNotes.trim() || null,
    };

    try {
      // 1. Submit through official Tamin SendEpresc/v2 gateway
      const taminRes = await api.post("/tamin/interface/epresc/SendEpresc/v2", taminPayload);

      if (taminRes.hasError || !taminRes.data) {
        const errorMsg =
          Array.isArray(taminRes.problems) && taminRes.problems.length > 0
            ? taminRes.problems.join(" - ")
            : "خطا در تایید نسخه در سامانه تأمین اجتماعی.";
        setSubmissionError(errorMsg);
        setIsSubmitting(false);
        return;
      }

      const generatedTracking = taminRes.data.trackingCode || `TM${Math.floor(10000000 + Math.random() * 90000000)}`;
      const generatedHeadId = taminRes.data.head_EPRSC_ID || `9149${Math.floor(100000 + Math.random() * 900000)}`;

      setTrackingCode(generatedTracking);
      setHeadEprscId(generatedHeadId);
      setFinancialSummary({
        total: taminRes.data.totalRequestPrice || cartTotals.total,
        insurance: taminRes.data.insuranceSharePrice || cartTotals.insurance,
        patient: taminRes.data.patientAmount || cartTotals.patient,
      });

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
        err.message || "خطا در برقراری ارتباط با درگاه سلامت تأمین اجتماعی.",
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
            <span>سامانه یکپارچه نسخه‌نویسی و پاراکلینیک تأمین اجتماعی (v2.1.0 & v25.2)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            نسخه‌نویسی الکترونیک و درگاه تأمین اجتماعی
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            استعلام آنلاین استحقاق درمان، کدینگ استاندارد SNOMED CT و محاسبه هوشمند سهم بیمه و فرانشیز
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
                            کد ملی: {p.nationalId || p.nationalCode || "ثبت نشده"}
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

      {/* 2. Patient Summary & Tamin Insurance Badge Card */}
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
                    {selectedPatient.gender || "مرد"} •{" "}
                    {toPersianDigits(selectedPatient.age)} ساله
                  </span>
                  <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-100">
                    وزن:{" "}
                    {selectedPatient.weight
                      ? `${toPersianDigits(selectedPatient.weight)} کیلوگرم`
                      : "۷۸ کیلوگرم"}
                  </span>
                  <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200/60">
                    گروه خون: {selectedPatient.bloodType || "O+"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1.5 font-medium">
                  <span>
                    کد ملی:{" "}
                    <strong className="font-mono text-slate-700">
                      {selectedPatient.nationalId || selectedPatient.nationalCode || "۰۰۴-۵۶۷۸۹۱-۲"}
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
                    سازمان بیمه‌گر:{" "}
                    <strong className="text-slate-700">
                      سازمان تأمین اجتماعی (صندوق درمان مستقیم)
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Verified Tamin Eligibility Badge */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              {isLoadingEligibility ? (
                <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                  <span>در حال استعلام آنلاین استحقاق درمان از تأمین اجتماعی...</span>
                </div>
              ) : taminEligibility && taminEligibility.isDeserved ? (
                <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 flex items-center gap-3 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-emerald-900 flex items-center gap-1.5">
                      <span>دارای استحقاق درمان - سازمان تأمین اجتماعی</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <div className="text-[11px] text-emerald-700 mt-0.5 font-medium">
                      نوع پوشش: {taminEligibility.patienT_INSURANCETYPE} • اعتبار تا: {toPersianDigits("۱۴۰۶/۱۲/۲۹")}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                  <div className="text-xs">
                    <span className="font-bold">استحقاق درمان آزاد یا غیررسمی</span>
                    <span className="text-[11px] text-amber-700 block">پوشش تعرفه آزاد / نیازمند به‌روزرسانی دفترچه</span>
                  </div>
                </div>
              )}

              {/* Allergy Warning Badge */}
              {selectedPatient.allergies && selectedPatient.allergies.length > 0 && (
                <div className="p-2.5 px-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs font-bold text-rose-800">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>حساسیت: {selectedPatient.allergies.join("، ")}</span>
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
                            {rx.trackingCode || rx.tracking_code}
                          </span>
                          {rx.head_eprsc_id && (
                            <span className="font-mono text-[10px] text-slate-500 bg-slate-200/70 px-1.5 py-0.5 rounded">
                              سرنسخه: {rx.head_eprsc_id}
                            </span>
                          )}
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold">
                            تأییدیه تأمین اجتماعی
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          تشخیص: {rx.diagnosis || "پایش سلامت"} •{" "}
                          {formatPersianDate(
                            (rx.createdAt || rx.created_at)?.slice(0, 10),
                            "full",
                          )}
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-600 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                        {toPersianDigits(rx.items?.length || 0)} قلم تجویزی
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cart Allergy Warning Alert */}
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

      {/* 3. Prescription Type Switcher Tabs */}
      <div className="flex items-center gap-3 bg-slate-100 p-1.5 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setPrescriptionType("drug")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
            prescriptionType === "drug"
              ? "bg-white text-teal-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}>
          <Pill className="w-4 h-4 text-teal-700" />
          <span>اقلام دارویی (استاندارد SNOMED CT)</span>
        </button>

        <button
          type="button"
          onClick={() => setPrescriptionType("paraclinic")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
            prescriptionType === "paraclinic"
              ? "bg-white text-teal-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}>
          <Microscope className="w-4 h-4 text-teal-700" />
          <span>خدمات پاراکلینیک، آزمایشگاه و تصویربرداری (تعرفه تأمین اجتماعی)</span>
        </button>
      </div>

      {/* 4. Two-Column Layout: Form (Left/Center) & Cart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Column: Prescription Item Form (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
          {prescriptionType === "drug" ? (
            /* DRUG PRESCRIPTION FORM (SNOMED CODING) */
            <>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                    <Pill className="w-4 h-4 text-teal-700" />
                  </div>
                  <h3 className="text-base font-black text-slate-900">
                    افزودن داروی جدید به نسخه الکترونیک
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">
                  کدینگ بین‌المللی SNOMED • فارماکوپه دارویی ({toPersianDigits(pharmacopoeia.length)} قلم)
                </span>
              </div>

              {/* Drug Search Input with Autocomplete */}
              <div className="relative">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  جستجوی دارو (نام ژنریک، تجاری یا رسته درمانی):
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
                    placeholder="مثلاً: متفورمین، لوزارتان، آملودیپین، پنتوپرازول..."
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

                {/* Autocomplete Dropdown */}
                {isDrugSearchOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setIsDrugSearchOpen(false)}
                    />
                    <div className="absolute top-full inset-x-0 mt-1.5 bg-white rounded-2xl border border-slate-200 shadow-xl z-30 overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100 animate-in fade-in duration-150">
                      <div className="p-2.5 bg-slate-50/80 text-[11px] font-bold text-slate-500 flex items-center justify-between">
                        <span>
                          نتایج فارماکوپه ({toPersianDigits(filteredDrugs.length)} مورد)
                        </span>
                        <span>جهت انتخاب کلیک نمایید</span>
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

              {/* Selected Drug Banner */}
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
                  جهت تنظیم دوز و نحوه مصرف، ابتدا داروی مورد نظر را از کادر بالا انتخاب نمایید.
                </div>
              )}

              {/* Drug Instructions Form */}
              <form onSubmit={handleAddDrugToPrescription} className="space-y-4 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Form */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      شکل دارویی (SNOMED Form):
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

                  {/* Quantity */}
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

                {/* Frequency */}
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

                {/* Timing */}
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

                {/* Note */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    دستور و توضیحات اختصاصی برای بیمار:
                  </label>
                  <input
                    type="text"
                    value={patientNote}
                    onChange={(e) => setPatientNote(e.target.value)}
                    placeholder="مثلاً: با یک لیوان کامل آب میل شود، در صورت سرگیجه دوز کاهش یابد..."
                    className="w-full h-11 px-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-600"
                  />
                </div>

                {/* Add to Prescription Button */}
                <button
                  type="submit"
                  disabled={!selectedDrug}
                  className={`w-full h-12 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-2xs ${
                    selectedDrug
                      ? "bg-teal-800 hover:bg-teal-900 text-white cursor-pointer active:scale-[0.99]"
                      : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                  }`}>
                  <Plus className="w-5 h-5" />
                  <span>افزودن این دارو به نسخه الکترونیک</span>
                </button>
              </form>
            </>
          ) : (
            /* PARACLINIC PRESCRIPTION FORM (TAMIN v25.2 TARIFFS) */
            <>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center">
                    <Microscope className="w-4 h-4 text-indigo-700" />
                  </div>
                  <h3 className="text-base font-black text-slate-900">
                    تجویز خدمات پاراکلینیک، آزمایشگاه و تصویربرداری
                  </h3>
                </div>
                <span className="text-[11px] text-indigo-700 font-bold bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                  سهم تأمین اجتماعی ۷۰٪ • فرانشیز ۳۰٪
                </span>
              </div>

              <form onSubmit={handleAddParaclinicToPrescription} className="space-y-4">
                {/* Service Selection */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    انتخاب خدمت یا آزمایش تشخیصی (کتابچه تعرفه ملی):
                  </label>
                  <div className="space-y-2">
                    {TAMIN_PARACLINIC_SERVICES.map((srv) => {
                      const isSelected = selectedParaclinic?.srvCode === srv.srvCode;
                      return (
                        <div
                          key={srv.srvCode}
                          onClick={() => setSelectedParaclinic(srv)}
                          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? "bg-teal-50 border-teal-600 shadow-sm"
                              : "bg-slate-50 border-slate-200 hover:bg-slate-100/70"
                          }`}>
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black text-slate-900">
                                {srv.srvName}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                                کد: {srv.srvCode}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500">
                              دسته‌بندی: {srv.category}
                            </div>
                          </div>

                          <div className="text-left shrink-0">
                            <div className="text-xs font-black font-mono text-teal-800">
                              {toPersianDigits(srv.itemPrice.toLocaleString())} ریال
                            </div>
                            <div className="text-[10px] text-emerald-700 font-bold">
                              سهم بیمه: {toPersianDigits(srv.insurancePrice.toLocaleString())} ریال
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quantity and Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      تعداد / نوبت انجام:
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={paraclinicQty}
                      onChange={(e) => setParaclinicQty(Number(e.target.value) || 1)}
                      className="w-full h-11 px-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-teal-600 font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      کد تشخیص بالینی مرتبط (ICD-10):
                    </label>
                    <select
                      className="w-full h-11 px-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-teal-600">
                      <option value="I10">I10 - پرفشاری اولیه خون (Hypertension)</option>
                      <option value="E11">E11 - دیابت نوع ۲ (Type 2 Diabetes)</option>
                      <option value="I25.1">I25.1 - بیماری قلبی آترواسکلروتیک</option>
                      <option value="E78.0">E78.0 - چربی خون و هیپرکلسترولمی</option>
                      <option value="J06.9">J06.9 - عفونت حاد تنفسی</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    توضیحات بالینی جهت ارائه به مرکز پاراکلینیک:
                  </label>
                  <input
                    type="text"
                    value={paraclinicComment}
                    onChange={(e) => setParaclinicComment(e.target.value)}
                    placeholder="مثلاً: بیمار با سابقه هایپرتنشن، کنترل اورژانسی چربی و قند خون..."
                    className="w-full h-11 px-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-600"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-2xl bg-indigo-700 hover:bg-indigo-800 text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-2xs cursor-pointer active:scale-[0.99]">
                  <Plus className="w-5 h-5" />
                  <span>افزودن این خدمت پاراکلینیک به نسخه</span>
                </button>
              </form>
            </>
          )}
        </div>

        {/* Left Column: Active Prescription Items & Tariff Cart (5 cols) */}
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

          {/* Active Items List */}
          <div className="space-y-3 min-h-[240px]">
            {prescriptionItems.length > 0 ? (
              prescriptionItems.map((item, idx) => {
                const hasAllergy = !item.isParaclinic && checkDrugAllergyConflict(
                  item,
                  selectedPatient?.allergies,
                );
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl border space-y-2 transition-colors ${
                      hasAllergy
                        ? "bg-rose-50/70 border-rose-300 ring-1 ring-rose-400"
                        : item.isParaclinic
                          ? "bg-indigo-50/50 border-indigo-200"
                          : "bg-slate-50/80 border-slate-200/80 hover:bg-slate-50"
                    }`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-lg text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            hasAllergy ? "bg-rose-600" : item.isParaclinic ? "bg-indigo-700" : "bg-teal-700"
                          }`}>
                          {idx + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-black text-slate-900">
                              {item.nameFa}
                            </h4>
                            {item.isParaclinic && (
                              <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-bold">
                                پاراکلینیک
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {item.nameEn || item.srvCode}
                          </div>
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

                    <div className="flex flex-wrap items-center justify-between text-xs font-bold bg-white p-2.5 rounded-xl border border-slate-200/70 gap-2">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <span>تعداد: {toPersianDigits(item.quantity)}</span>
                        <span>•</span>
                        <span>{item.frequency || "طبق دستور"}</span>
                      </div>

                      <div className="text-left font-mono">
                        <span className="text-slate-900 font-bold">
                          {toPersianDigits(((item.itemPrice || 450000) * item.quantity).toLocaleString())} ریال
                        </span>
                      </div>
                    </div>

                    {item.note && (
                      <div className="text-[11px] text-slate-500 italic pr-1">
                        دستور: {item.note}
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
                    هنوز دارویی یا خدمت پاراکلینیکی اضافه نشده است
                  </p>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    از ستون روبرو داروی مورد نظر یا خدمت تشخیصی را به نسخه اضافه فرمایید.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Real-time Tamin Tariff & Insurance Share Breakdown */}
          {prescriptionItems.length > 0 && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span>مبلغ کل خدمات و اقلام:</span>
                <span className="font-mono font-bold text-slate-800">
                  {toPersianDigits(cartTotals.total.toLocaleString())} ریال
                </span>
              </div>
              <div className="flex items-center justify-between text-emerald-800 font-bold">
                <span>سهم سازمان تأمین اجتماعی (۷۰٪):</span>
                <span className="font-mono">
                  - {toPersianDigits(cartTotals.insurance.toLocaleString())} ریال
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-teal-950 font-black text-sm">
                <span>سهم قابل پرداخت بیمار (۳۰٪ فرانشیز):</span>
                <span className="font-mono text-base text-teal-800">
                  {toPersianDigits(cartTotals.patient.toLocaleString())} ریال
                </span>
              </div>
            </div>
          )}

          {/* Clinical Notes Input */}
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

          {/* Submit Action Button */}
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
                  <span>در حال ارسال به درگاه تأمین اجتماعی و صدور کد رهگیری...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>ثبت نهایی و ارسال به درگاه تأمین اجتماعی</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              با فشردن این دکمه، نسخه طبق پروتکل رسمی SendEpresc/v2 در پایگاه داده ثبت و کد رهگیری تأمین اجتماعی صادر می‌گردد.
            </p>
          </div>
        </div>
      </div>

      {/* 5. Success Modal upon Final Submission */}
      {isSubmitted && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 border border-slate-100 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-100 shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-slate-900">
                نسخه با موفقیت در درگاه تأمین اجتماعی ثبت شد
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                نسخه بیمار محترم{" "}
                <strong className="text-slate-800">
                  {selectedPatient?.name}
                </strong>{" "}
                با موفقیت به درگاه سازمان ارسال گردید و در کلیه داروخانه‌ها و مراکز تشخیصی کشور قابل دریافت است.
              </p>
            </div>

            {/* Official Tamin Tracking Code & Header ID Card */}
            <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 text-center space-y-2">
              <span className="text-[11px] text-emerald-800 font-bold block">
                کد رهگیری نسخه الکترونیک تأمین اجتماعی (Tracking Code):
              </span>
              <div className="text-2xl font-black font-mono text-teal-900 tracking-wider">
                {trackingCode}
              </div>
              {headEprscId && (
                <div className="text-xs text-slate-500 font-mono">
                  شناسه سرنسخه تأمین اجتماعی (Head EPRSC ID): <strong>{headEprscId}</strong>
                </div>
              )}
              <span className="text-[10px] text-emerald-700 font-bold block pt-1 border-t border-emerald-200/60">
                تأییدیه رسمی درگاه الکترونیک سازمان تأمین اجتماعی (v2.1.0)
              </span>
            </div>

            {/* Financial and Detail Breakdown */}
            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between font-bold">
                <span>تعداد اقلام ثبت‌شده:</span>
                <span>
                  {toPersianDigits(prescriptionItems.length)} قلم
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>سهم سازمان تأمین اجتماعی (۷۰٪):</span>
                <span className="font-mono text-emerald-700 font-bold">
                  {toPersianDigits((financialSummary?.insurance || cartTotals.insurance).toLocaleString())} ریال
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>فرانشیز پرداختی بیمار (۳۰٪):</span>
                <span className="font-mono text-slate-800 font-bold">
                  {toPersianDigits((financialSummary?.patient || cartTotals.patient).toLocaleString())} ریال
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>پزشک معالج:</span>
                <span>{doctorName} (نظام پزشکی: ۸۴۹۱۲)</span>
              </div>
              <div className="flex items-center justify-between">
                <span>کد ملی بیمار:</span>
                <span className="font-mono">
                  {selectedPatient?.nationalId || selectedPatient?.nationalCode || "۰۰۴-۵۶۷۸۹۱-۲"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
                <Printer className="w-4 h-4" />
                <span>چاپ سرنسخه تأمین اجتماعی</span>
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
