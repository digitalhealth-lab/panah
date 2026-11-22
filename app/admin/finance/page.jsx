"use client";

import React, { useState, useEffect } from 'react';
import { CreditCard, TrendingUp, CheckCircle2, ArrowDownLeft, RefreshCw } from 'lucide-react';
import { api } from '../../../src/services/apiClient';
import { toPersianDigits, formatPrice } from '../../../src/utils/formatters';

export default function AdminFinancePage() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/admin/stats');
      if (res.success && res.stats) {
        setStats(res.stats);
      }
    } catch (err) {
      console.error('Failed to load finance stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const totalRevenue = stats?.totalRevenue || 0;
  const platformFee = Math.round(totalRevenue * 0.1);
  const doctorPayout = totalRevenue - platformFee;
  const successfulTxCount = stats ? (stats.totalAppointments - stats.cancelledAppointments) : 0;

  return (
    <div className="space-y-6 font-rokh text-slate-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            تراکنش‌های مالی، درگاه‌های پرداخت و تسویه‌ها
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            پایش کلیه تراکنش‌های واریزی بیماران، کارمزد پلتفرم و حواله‌های پایا و ساتنا برای پزشکان
          </p>
        </div>

        <button
          type="button"
          onClick={loadStats}
          className="h-10 px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          <span>به‌روزرسانی</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="text-xs font-bold text-slate-400 mb-1">گردش مالی کل نوبت‌ها</div>
          <div className="text-2xl sm:text-3xl font-black text-indigo-950">
            {formatPrice(totalRevenue)}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">
            {toPersianDigits(successfulTxCount)} تراکنش موفق ثبت‌شده
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="text-xs font-bold text-slate-400 mb-1">تسویه‌های پزشکان (سهم خالص)</div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700">
            {formatPrice(doctorPayout)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">نرخ سهم ۹۰٪ مشاوره‌ها</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="text-xs font-bold text-slate-400 mb-1">کارمزد ناخالص پلتفرم</div>
          <div className="text-2xl sm:text-3xl font-black text-indigo-950">
            {formatPrice(platformFee)}
          </div>
          <div className="text-[11px] text-indigo-600 font-medium mt-1">نرخ کارمزد مصوب ۱۰٪ سامانه</div>
        </div>
      </div>
    </div>
  );
}
