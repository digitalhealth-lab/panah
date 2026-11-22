"use client";

import React, { useState, useEffect } from "react";
import {
  CalendarPlus,
  X,
  User,
  Phone,
  Clock,
  Calendar,
  Video,
  Building2,
  PhoneCall,
  Check,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Search,
} from "lucide-react";
import { api } from "../../services/apiClient";
import {
  AppointmentService,
  APPOINTMENTS_UPDATED_EVENT,
} from "../../services/appointmentService";
import { getSession } from "../../utils/auth";
import { toPersianDigits, formatPrice } from "../../utils/formatters";
import {
  formatPersianDate,
  toISODateString,
  addDays,
} from "../../utils/jalaliDate";

interface QuickAddAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (appointment: any) => void;
}

export default function QuickAddAppointmentModal({
  isOpen,
  onClose,
  onSuccess,
}: QuickAddAppointmentModalProps) {
  const session = getSession();
  const doctorId = session?.doctorId || "doc-001";
  const doctorName = session?.name || "دکتر مریم رضایی";

  const [patients, setPatients] = useState<any[]>([]);
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [patientSearch, setPatientSearch] = useState("");
  const [isPatientDropdownOpen, setIsPatientDropdownOpen] = useState(false);

  // New patient fallback inputs
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [newPatientName, setNewPatientName] = useState("");
  const [newPatientPhone, setNewPatientPhone] = useState("0912");
  const [newPatientAge, setNewPatientAge] = useState("70");

  // Booking fields
  const [selectedDate, setSelectedDate] = useState(() =>
    toISODateString(new Date()),
  );
  const [selectedTime, setSelectedTime] = useState("10:00");
  const [visitType, setVisitType] = useState<"video" | "phone" | "in_person">(
    "video",
  );
  const [reason, setReason] = useState("بررسی وضعیت عمومی و معاینه دوره‌ای");

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load patients from SQLite
  useEffect(() => {
    if (!isOpen) return;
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
          setSelectedPatientId(res.patients[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingPatients(false));
  }, [isOpen]);

  if (!isOpen) return null;

  // Next 5 selectable days
  const dateOptions = [0, 1, 2, 3, 4].map((offset) => {
    const d = addDays(new Date(), offset);
    const iso = toISODateString(d);
    return {
      iso,
      label:
        offset === 0
          ? "امروز"
          : offset === 1
            ? "فردا"
            : formatPersianDate(iso, "full"),
      formatted: formatPersianDate(iso, "monthDay"),
    };
  });

  const timeSlots = [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
    "17:30",
  ];

  const quickReasons = [
    "بررسی فشار خون و نارسایی قلبی",
    "پایش قند خون و تنظیم دوز انسولین",
    "بررسی نتایج آزمایش‌ها و چکاپ",
    "مشاوره علائم تنفسی و سرگیجه",
  ];

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  const filteredPatients = patients.filter((p) => {
    if (!patientSearch.trim()) return true;
    const q = patientSearch.trim().toLowerCase();
    const nameMatch = p.name?.toLowerCase().includes(q);
    const phoneMatch = p.phone?.includes(q);
    const codeMatch = p.nationalId?.includes(q) || p.nationalCode?.includes(q);
    return nameMatch || phoneMatch || codeMatch;
  });

  const getEndTime = (startTime: string) => {
    const [h, m] = startTime.split(":").map(Number);
    const total = h * 60 + m + 30;
    const endH = String(Math.floor(total / 60)).padStart(2, "0");
    const endM = String(total % 60).padStart(2, "0");
    return `${endH}:${endM}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    let finalPatientName = "";
    let finalPatientPhone = "";
    let finalPatientAge = 70;
    let finalPatientId = "";

    if (isNewPatient) {
      if (!newPatientName.trim()) {
        setErrorMessage("لطفاً نام بیمار را وارد فرمایید.");
        return;
      }
      finalPatientName = newPatientName.trim();
      finalPatientPhone = newPatientPhone.trim() || "09120000000";
      finalPatientAge = Number(newPatientAge) || 70;
      finalPatientId = `pt-${Date.now()}`;
    } else {
      if (!selectedPatient) {
        setErrorMessage("لطفاً بیمار را انتخاب فرمایید.");
        return;
      }
      finalPatientName = selectedPatient.name;
      finalPatientPhone = selectedPatient.phone;
      finalPatientAge = selectedPatient.age || 70;
      finalPatientId = selectedPatient.id;
    }

    const price =
      visitType === "video" ? 350000 : visitType === "phone" ? 280000 : 450000;
    const typeTitle =
      visitType === "video"
        ? "مشاوره تصویری مستقیم"
        : visitType === "phone"
          ? "مشاوره تلفنی"
          : "مشاوره حضوری مطب";

    setIsSubmitting(true);

    try {
      const res = await api.post("/appointments", {
        doctorId,
        doctorName,
        doctorSpecialty: "فوق‌تخصص قلب و عروق سالمندان",
        patientId: finalPatientId,
        patientName: finalPatientName,
        patientPhone: finalPatientPhone,
        patientAge: finalPatientAge,
        appointmentDate: selectedDate,
        startTime: selectedTime,
        endTime: getEndTime(selectedTime),
        visitType,
        typeTitle,
        price,
        reason,
        status: "confirmed",
      });

      if (!res.success) {
        setErrorMessage(res.error || "خطا در ثبت نوبت در پایگاه داده.");
        setIsSubmitting(false);
        return;
      }

      setSuccessMessage(
        "نوبت جدید با موفقیت در پایگاه داده و برنامه کاری پزشک ثبت شد.",
      );

      // Refresh memory cache and dispatch synchronization events
      AppointmentService.refreshFromApi(doctorId);
      window.dispatchEvent(new CustomEvent(APPOINTMENTS_UPDATED_EVENT));

      if (onSuccess && res.appointment) {
        onSuccess(res.appointment);
      }

      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMessage(err.message || "خطا در برقراری ارتباط با سرور.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-rokh select-none"
      dir="rtl">
      <div
        className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full border border-slate-100 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center shrink-0 border border-teal-100">
              <CalendarPlus className="w-6 h-6 text-teal-700" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">
                افزودن نوبت جدید برای بیمار
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ثبت مستقیم نوبت مشاوره و هماهنگی در تقویم کاری پزشک
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error / Success Notifications */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Patient Selection Mode */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <User className="w-4 h-4 text-teal-700" />
                <span>مشخصات بیمار:</span>
              </label>

              <button
                type="button"
                onClick={() => setIsNewPatient(!isNewPatient)}
                className="text-xs font-bold text-teal-800 hover:text-teal-900 underline cursor-pointer">
                {isNewPatient ? "انتخاب از بیماران موجود" : "+ ثبت بیمار جدید"}
              </button>
            </div>

            {isNewPatient ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    نام کامل بیمار:
                  </label>
                  <input
                    type="text"
                    value={newPatientName}
                    onChange={(e) => setNewPatientName(e.target.value)}
                    placeholder="مثال: حاج محمد کریمی"
                    className="w-full h-10 px-3 text-xs rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-teal-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    سن بیمار:
                  </label>
                  <input
                    type="number"
                    value={newPatientAge}
                    onChange={(e) => setNewPatientAge(e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    شماره تماس همراه:
                  </label>
                  <input
                    type="tel"
                    value={newPatientPhone}
                    onChange={(e) => setNewPatientPhone(e.target.value)}
                    placeholder="0912xxxxxxx"
                    className="w-full h-10 px-3 text-xs rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-teal-700 font-mono"
                  />
                </div>
              </div>
            ) : (
              <div className="relative">
                <div
                  onClick={() =>
                    setIsPatientDropdownOpen(!isPatientDropdownOpen)
                  }
                  className="h-11 px-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-between cursor-pointer text-xs font-bold text-slate-800">
                  {selectedPatient ? (
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900">
                        {selectedPatient.name}
                      </span>
                      <span className="text-slate-500 font-normal">
                        ({selectedPatient.gender || "سالمند"} •{" "}
                        {toPersianDigits(selectedPatient.age)} ساله)
                      </span>
                      {selectedPatient.nationalId && (
                        <span className="text-[10px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-100 font-mono">
                          {selectedPatient.nationalId}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-400">
                      یک بیمار را انتخاب فرمایید...
                    </span>
                  )}
                  <span className="text-slate-400 text-xs">▼</span>
                </div>

                {/* Dropdown with search */}
                {isPatientDropdownOpen && (
                  <div className="absolute top-12 right-0 left-0 z-30 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 space-y-1.5 animate-in fade-in duration-100">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3" />
                      <input
                        type="text"
                        value={patientSearch}
                        onChange={(e) => setPatientSearch(e.target.value)}
                        placeholder="جستجوی نام یا کد ملی بیمار..."
                        className="w-full h-9 pr-9 pl-3 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-700"
                        autoFocus
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-1">
                      {filteredPatients.length === 0 ? (
                        <div className="p-3 text-center text-xs text-slate-400">
                          بیماری با این مشخصات یافت نشد
                        </div>
                      ) : (
                        filteredPatients.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => {
                              setSelectedPatientId(p.id);
                              setIsPatientDropdownOpen(false);
                            }}
                            className={`p-2 rounded-xl text-xs flex items-center justify-between cursor-pointer transition-colors ${
                              selectedPatientId === p.id
                                ? "bg-teal-50 text-teal-900 font-bold"
                                : "hover:bg-slate-50 text-slate-700"
                            }`}>
                            <div className="flex items-center gap-2">
                              <span>{p.name}</span>
                              <span className="text-[11px] text-slate-400 font-normal">
                                ({toPersianDigits(p.age)} ساله)
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-slate-400">
                              {p.nationalId || p.phone}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Date Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-teal-700" />
              <span>تاریخ مشاوره:</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {dateOptions.map((opt) => (
                <button
                  key={opt.iso}
                  type="button"
                  onClick={() => setSelectedDate(opt.iso)}
                  className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                    selectedDate === opt.iso
                      ? "border-teal-700 bg-teal-50 text-teal-900 font-black shadow-2xs"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}>
                  <div className="text-[11px] font-bold">{opt.label}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {opt.formatted}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Time Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-teal-700" />
              <span>ساعت مشاوره:</span>
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {timeSlots.map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => setSelectedTime(time)}
                  className={`h-9 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                    selectedTime === time
                      ? "border-teal-700 bg-teal-700 text-white shadow-2xs"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}>
                  {time}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Visit Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 block">
              نوع و شیوه مشاوره:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                {
                  id: "video",
                  label: "مشاوره تصویری",
                  icon: Video,
                  price: "۳۵۰,۰۰۰ تومان",
                },
                {
                  id: "phone",
                  label: "مشاوره تلفنی",
                  icon: PhoneCall,
                  price: "۲۸۰,۰۰۰ تومان",
                },
                {
                  id: "in_person",
                  label: "مطب حضوری",
                  icon: Building2,
                  price: "۴۵۰,۰۰۰ تومان",
                },
              ].map((t) => {
                const IconComponent = t.icon;
                const isSelected = visitType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setVisitType(t.id as any)}
                    className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? "border-teal-700 bg-teal-50 text-teal-900 font-bold ring-1 ring-teal-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}>
                    <IconComponent
                      className={`w-4 h-4 mx-auto mb-1 ${isSelected ? "text-teal-700" : "text-slate-400"}`}
                    />
                    <div className="text-xs font-black">{t.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {t.price}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Reason for Visit */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 block">
              علت مراجعه یا شرح وضعیت:
            </label>
            <div className="flex flex-wrap gap-1.5 mb-1.5">
              {quickReasons.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                    reason === r
                      ? "border-teal-700 bg-teal-50 text-teal-800 font-bold"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}>
                  {r}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-teal-700"
              placeholder="شرح مختصر علت مراجعه بیمار..."
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 h-12 bg-teal-800 hover:bg-teal-900 text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-sm shadow-teal-900/10">
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>در حال ثبت نوبت ...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>ثبت و تایید نوبت در برنامه مطب</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 h-12 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-2xl text-xs sm:text-sm font-bold transition-colors cursor-pointer">
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
