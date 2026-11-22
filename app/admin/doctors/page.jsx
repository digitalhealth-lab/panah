"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Stethoscope,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  RefreshCw,
  Loader2,
  AlertCircle,
  Star,
  Building2,
  Calendar,
  X,
  User,
} from "lucide-react";
import { api } from "../../../src/services/apiClient";
import { toPersianDigits } from "../../../src/utils/formatters";

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // Load real doctor records from Unified SQLite REST API
  const loadDoctors = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get("/admin/doctors");
      if (res.success && Array.isArray(res.doctors)) {
        setDoctors(res.doctors);
      } else {
        setError(res.error || "خطا در دریافت لیست پزشکان از سرور.");
      }
    } catch (err) {
      setError("امکان برقراری ارتباط با پایگاه داده وجود ندارد.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  // Filtered doctors based on search term
  const filteredDoctors = useMemo(() => {
    if (!searchQuery.trim()) return doctors;
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const nameMatch = doc.name?.toLowerCase().includes(q);
      const specMatch = doc.specialty?.toLowerCase().includes(q);
      const codeMatch = doc.medicalCouncilCode?.toLowerCase().includes(q);
      const hospMatch = doc.hospital?.toLowerCase().includes(q);
      return nameMatch || specMatch || codeMatch || hospMatch;
    });
  }, [doctors, searchQuery]);

  return (
    <div className="space-y-6 font-rokh text-slate-900 pb-12">
      {/* 1. Header Banner & Search Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-1">
            <Stethoscope className="w-3.5 h-3.5" />
            <span>پایگاه داده پزشکان پناه </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            مدیریت پزشکان و وضعیت فعالیت
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            نظارت بر پرونده‌های نظام پزشکی، تعداد نوبت‌های ثبت‌شده و فعالیت در
            مطب آنلاین
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی نام پزشک یا کد نظام پزشکی..."
              className="w-full h-10 pr-9 pl-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-2xs"
            />
          </div>

          <button
            type="button"
            onClick={loadDoctors}
            disabled={isLoading}
            className="h-10 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs shrink-0"
            title="بازخوانی اطلاعات از دیتابیس">
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-indigo-600" : ""}`}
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
            onClick={loadDoctors}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs transition-colors cursor-pointer">
            تلاش مجدد
          </button>
        </div>
      )}

      {/* 3. Doctors List / Loading / Empty States */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-3">
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
            <span className="text-xs font-bold">
              در حال بارگذاری اطلاعات پزشکان از دیتابیس مرکزی...
            </span>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <Stethoscope className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">
              هیچ پزشکی با این مشخصات یافت نشد.
            </p>
            <p className="text-xs text-slate-400">
              لطفاً عبارت جستجو را تغییر دهید.
            </p>
          </div>
        ) : (
          filteredDoctors.map((doc) => (
            <div
              key={doc.id}
              className="p-4 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-100 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={
                    doc.avatar ||
                    "/panah/doctors/woman1.png"
                  }
                  alt={doc.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black text-slate-900">
                      {doc.name}
                    </span>
                    <span className="text-xs text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      کد نظام:{" "}
                      {toPersianDigits(doc.medicalCouncilCode || "ن-۹۹۰۰۰")}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      {toPersianDigits(doc.rating || 4.9)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    {doc.specialty}
                  </p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    <span>{doc.hospital || "مرکز سلامت پناه"}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                <div className="text-left sm:text-right">
                  <span className="block text-xs font-black text-indigo-900">
                    {toPersianDigits(doc.totalAppointments || 0)} نوبت
                  </span>
                  <span className="text-[10px] text-slate-400">
                    کل مراجعین ثبت‌شده
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedDoctor(doc)}
                  className="h-9 px-3.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 rounded-xl text-xs font-bold border border-indigo-100 transition-colors cursor-pointer">
                  مشاهده پرونده کامل
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 4. Doctor Detail Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-200 shadow-2xl relative text-right space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setSelectedDoctor(null)}
              className="absolute top-5 left-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <img
                src={selectedDoctor.avatar}
                alt={selectedDoctor.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-200"
              />
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>پزشک معتبر و تاییدشده سامانه</span>
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {selectedDoctor.name}
                </h3>
                <p className="text-xs text-slate-600 font-bold">
                  {selectedDoctor.specialty}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 block text-[11px]">
                  شناسه پزشک:
                </span>
                <span className="font-mono font-bold text-slate-900">
                  {selectedDoctor.id}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 block text-[11px]">
                  کد نظام پزشکی:
                </span>
                <span className="font-bold text-slate-900">
                  {toPersianDigits(
                    selectedDoctor.medicalCouncilCode || "ن-۹۹۰۰۰",
                  )}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 block text-[11px]">
                  بیمارستان همکار:
                </span>
                <span className="font-bold text-slate-900 truncate block">
                  {selectedDoctor.hospital || "مرکز پناه"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 block text-[11px]">
                  تعداد کل نوبت‌ها:
                </span>
                <span className="font-bold text-indigo-700">
                  {toPersianDigits(selectedDoctor.totalAppointments || 0)}{" "}
                  مشاوره
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSelectedDoctor(null)}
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
