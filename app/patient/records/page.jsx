"use client";

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Eye,
  Calendar,
  ShieldCheck,
  Microscope,
  Pill,
  Clock,
  Printer,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { toPersianDigits } from '@/src/utils/formatters';
import { formatPersianDate } from '@/src/utils/jalaliDate';
import { api } from '@/src/services/apiClient';

export default function PatientRecordsPage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activePrescription, setActivePrescription] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    api
      .get("/patient/prescriptions?patientId=pt-001")
      .then((res) => {
        if (res.success && Array.isArray(res.prescriptions)) {
          setPrescriptions(res.prescriptions);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-6 font-rokh text-slate-900 select-none pb-12" dir="rtl">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          پرونده پزشکی و نسخه‌های الکترونیک تأمین اجتماعی
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          سوابق نسخه‌های ثبت‌شده در درگاه تأمین اجتماعی، دستورهای دارویی و ارجاعات پاراکلینیک
        </p>
      </div>

      {/* Insurance Status Card */}
      <div className="p-4 rounded-3xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-black text-emerald-900 block">
              پوشش بیمه درمان سازمان تأمین اجتماعی فعال است
            </span>
            <span className="text-[11px] text-emerald-700">
              صندوق درمان مستقیم • تعرفه خدمات دارویی و پاراکلینیک با سهم بیمه ۷۰٪
            </span>
          </div>
        </div>

        <span className="text-[11px] font-mono font-bold bg-white px-3 py-1 rounded-xl text-emerald-800 border border-emerald-200">
          اعتبار تا ۱۴۰۶/۱۲/۲۹
        </span>
      </div>

      {/* Prescriptions List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2 bg-white rounded-3xl border border-slate-100">
            <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
            <span>در حال بارگذاری پرونده نسخه‌های الکترونیک...</span>
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-slate-100 text-center space-y-2">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">تاکنون نسخه‌ای در سامانه ثبت نشده است</p>
          </div>
        ) : (
          prescriptions.map((rx) => {
            const hasParaclinic = rx.items?.some((i) => i.srvType && i.srvType !== "01");
            return (
              <div
                key={rx.id}
                className="p-5 rounded-3xl bg-white border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 hover:border-teal-200 transition-colors">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      hasParaclinic
                        ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                    }`}>
                    {hasParaclinic ? (
                      <Microscope className="w-6 h-6" />
                    ) : (
                      <Pill className="w-6 h-6" />
                    )}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 truncate">
                        {rx.diagnosis || "نسخه و مشاوره پایش سلامت سالمند"}
                      </h3>
                      <span className="text-xs font-mono font-black text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-100">
                        رهگیری: {rx.trackingCode || rx.tracking_code}
                      </span>
                      {rx.head_eprsc_id && (
                        <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          سرنسخه: {rx.head_eprsc_id}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500">
                      پزشک معالج: {rx.doctorName || "دکتر مریم رضایی"} •{" "}
                      {formatPersianDate((rx.createdAt || rx.created_at)?.slice(0, 10), "full")}
                    </p>

                    {(rx.insurance_share_price || rx.total_request_price) && (
                      <div className="text-[11px] text-emerald-700 font-bold flex items-center gap-2 pt-0.5">
                        <span>سهم تأمین اجتماعی (۷۰٪):</span>
                        <span className="font-mono">
                          {toPersianDigits((rx.insurance_share_price || 0).toLocaleString())} ریال
                        </span>
                        <span>•</span>
                        <span className="text-slate-600">پرداختی بیمار:</span>
                        <span className="font-mono text-slate-800">
                          {toPersianDigits((rx.patient_amount || 0).toLocaleString())} ریال
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-stretch sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setActivePrescription(rx)}
                    className="flex-1 sm:flex-none h-11 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200/80 transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                    <Eye className="w-4 h-4 text-slate-500" />
                    <span>مشاهده جزئیات</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex-1 sm:flex-none h-11 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                    <Download className="w-4 h-4 text-emerald-700" />
                    <span>چاپ نسخه</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Prescription Detail Modal */}
      {activePrescription && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full space-y-4 border border-slate-100 shadow-2xl animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-teal-700" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    جزئیات نسخه الکترونیک تأمین اجتماعی
                  </h3>
                  <span className="text-xs font-mono text-teal-800 font-bold">
                    کد رهگیری: {activePrescription.trackingCode || activePrescription.tracking_code}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActivePrescription(null)}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">پزشک صادرکننده:</span>
                <span className="font-bold text-slate-900">{activePrescription.doctorName || "دکتر مریم رضایی"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">تشخیص بالینی:</span>
                <span className="font-bold text-slate-900">{activePrescription.diagnosis || "پایش سلامت عمومی"}</span>
              </div>
              {activePrescription.head_eprsc_id && (
                <div className="flex justify-between">
                  <span className="text-slate-500">شناسه سرنسخه تأمین اجتماعی:</span>
                  <span className="font-mono font-bold text-teal-900">{activePrescription.head_eprsc_id}</span>
                </div>
              )}
            </div>

            {/* Items */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block">اقلام و خدمات تجویز شده:</span>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {activePrescription.items?.map((it, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-slate-900">{it.nameFa || it.name || it.srvName}</span>
                      <span className="font-mono text-slate-500">{it.dosage || it.category || ""}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 text-[11px]">
                      <span>{it.frequency || "طبق دستور"}</span>
                      <span>تعداد: {toPersianDigits(it.quantity || it.srvQty || 1)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial breakdown */}
            {(activePrescription.insurance_share_price || activePrescription.total_request_price) && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-1 text-emerald-950 font-bold">
                <div className="flex justify-between">
                  <span>سهم سازمان تأمین اجتماعی (۷۰٪):</span>
                  <span className="font-mono">{toPersianDigits((activePrescription.insurance_share_price || 0).toLocaleString())} ریال</span>
                </div>
                <div className="flex justify-between text-slate-800">
                  <span>فرانشیز سهم بیمار (۳۰٪):</span>
                  <span className="font-mono">{toPersianDigits((activePrescription.patient_amount || 0).toLocaleString())} ریال</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full h-11 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer">
              <Printer className="w-4 h-4" />
              <span>چاپ نسخه رسمی تأمین اجتماعی</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
