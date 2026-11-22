"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Users,
  Search,
  PhoneCall,
  CheckCircle2,
  RefreshCw,
  Loader2,
  AlertCircle,
  X,
  Calendar,
  FileText,
  User,
} from "lucide-react";
import { api } from "../../../src/services/apiClient";
import { toPersianDigits } from "../../../src/utils/formatters";

export default function AdminPatientsPage() {
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Load real patient records from Unified SQLite REST API
  const loadPatients = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get("/admin/patients");
      if (res.success && Array.isArray(res.patients)) {
        setPatients(res.patients);
      } else {
        setError(res.error || "خطا در دریافت لیست بیماران از سرور.");
      }
    } catch (err) {
      setError("امکان برقراری ارتباط با پایگاه داده وجود ندارد.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  // Filtered patients based on search term
  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return patients;
    const q = searchQuery.trim().toLowerCase();
    return patients.filter((pt) => {
      const nameMatch = pt.name?.toLowerCase().includes(q);
      const phoneMatch = pt.phone?.includes(q);
      const codeMatch = pt.nationalCode?.includes(q);
      const idMatch = pt.id?.toLowerCase().includes(q);
      return nameMatch || phoneMatch || codeMatch || idMatch;
    });
  }, [patients, searchQuery]);

  return (
    <div className="space-y-6 font-rokh text-slate-900 pb-12">
      {/* 1. Header Banner & Search Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs font-bold mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>پایگاه داده پرونده سلامت سالمندان </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            مدیریت بیماران و پرونده‌های سلامت
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            پایش هویت بیماران سالمند، شماره‌های تماس همراهان و آمار کل
            مشاوره‌های ثبت‌شده
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی نام، تلفن یا کدملی بیمار..."
              className="w-full h-10 pr-9 pl-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 shadow-2xs"
            />
          </div>

          <button
            type="button"
            onClick={loadPatients}
            disabled={isLoading}
            className="h-10 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs shrink-0"
            title="بازخوانی اطلاعات از دیتابیس">
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-emerald-600" : ""}`}
            />
            <span className="hidden sm:inline">بازخوانی</span>
          </button>
        </div>
      </div>

      {/* 2. Error State */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-bold">{error}</span>
          </div>
          <button
            type="button"
            onClick={loadPatients}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs transition-colors cursor-pointer">
            تلاش مجدد
          </button>
        </div>
      )}

      {/* 3. Patients List / Loading / Empty States */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-3">
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
            <span className="text-xs font-bold">
              در حال بارگذاری لیست بیماران از دیتابیس مرکزی...
            </span>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <Users className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">
              هیچ پرونده بیماری با این مشخصات یافت نشد.
            </p>
            <p className="text-xs text-slate-400">
              لطفاً عبارت جستجو را تغییر دهید.
            </p>
          </div>
        ) : (
          filteredPatients.map((patient) => (
            <div
              key={patient.id}
              className="p-4 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-100 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100/70 border border-emerald-200 text-emerald-800 flex items-center justify-center font-black text-sm shrink-0">
                  {patient.name?.slice(0, 2) || "بی"}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black text-slate-900">
                      {patient.name}
                    </span>
                    <span className="text-xs text-slate-500 font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      {toPersianDigits(patient.age || 70)} ساله
                    </span>
                    {patient.nationalCode && (
                      <span className="text-xs text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                        کد ملی: {toPersianDigits(patient.nationalCode)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 flex items-center gap-1 font-mono dir-ltr">
                    <PhoneCall className="w-3 h-3 text-slate-400" />
                    <span>{toPersianDigits(patient.phone)}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                <div className="text-left sm:text-right">
                  <span className="block text-xs font-black text-emerald-800">
                    {toPersianDigits(patient.totalAppointments || 0)} مشاوره
                  </span>
                  <span className="text-[10px] text-slate-400">
                    سوابق نوبت‌ها
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPatient(patient)}
                  className="h-9 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer">
                  مشاهده سوابق و پرونده
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 4. Patient Detail Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-200 shadow-2xl relative text-right space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setSelectedPatient(null)}
              className="absolute top-5 left-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black text-base border border-emerald-100">
                <User className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>پرونده سلامت الکترونیک فعال</span>
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {selectedPatient.name}
                </h3>
                <p className="text-xs text-slate-500 font-bold">
                  {toPersianDigits(selectedPatient.age || 70)} سال سن
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                <span className="text-slate-500">شناسه اختصاصی پرونده:</span>
                <span className="font-mono font-bold text-slate-900">
                  {selectedPatient.id}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                <span className="text-slate-500">شماره همراه تماس:</span>
                <span className="font-mono font-bold text-slate-900">
                  {toPersianDigits(selectedPatient.phone)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                <span className="text-slate-500">کد ملی بیمار:</span>
                <span className="font-bold text-slate-900">
                  {toPersianDigits(selectedPatient.nationalCode || "ثبت نشده")}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                <span className="text-slate-500">
                  تعداد کل نوبت‌های رزروشده:
                </span>
                <span className="font-bold text-emerald-800">
                  {toPersianDigits(selectedPatient.totalAppointments || 0)} نوبت
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="w-full h-11 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer">
                بستن پنجره
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
