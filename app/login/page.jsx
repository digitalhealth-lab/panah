"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Loader2,
  Phone,
  KeyRound,
  CheckCircle2,
  ArrowLeft,
  Heart,
  Stethoscope,
  Shield,
  FlaskConical,
  X,
  ChevronLeft,
} from 'lucide-react';
import { toPersianDigits } from '@/src/utils/formatters';
import { setSession, TEST_PROFILES } from '@/src/utils/auth';

export default function LoginPage() {
  const router = useRouter();

  // Safe React Router navigate
  let navigate = null;
  try {
    navigate = useNavigate();
  } catch {
    navigate = null;
  }

  // Navigation redirect helper
  const navigateTo = (destination) => {
    if (typeof navigate === 'function') {
      navigate(destination);
    } else if (router?.push) {
      router.push(destination);
    } else if (typeof window !== 'undefined') {
      window.location.href = `${import.meta.env.BASE_URL}${destination.replace(/^\//, '')}`;
    }
  };

  // Step state: 'phone' or 'otp'
  const [step, setStep] = useState('phone');

  // Input states
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);

  // Loading & status states
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('در حال انتقال به پیشخوان کاربری...');
  const [resendCountdown, setResendCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // Test Roles Modal state
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);

  // References for OTP auto-advance inputs
  const otpRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];
  const phoneInputRef = useRef(null);

  // Reliable navigation handler for returning to homepage
  const handleGoHome = (e) => {
    if (e) e.preventDefault();
    navigateTo('/');
  };

  // Focus management on step change
  useEffect(() => {
    if (step === 'phone') {
      phoneInputRef.current?.focus();
    } else if (step === 'otp') {
      otpRefs[0]?.current?.focus();
    }
  }, [step]);

  // Resend countdown timer for step 2
  useEffect(() => {
    let timer;
    if (step === 'otp' && resendCountdown > 0) {
      timer = setInterval(() => {
        setResendCountdown((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, resendCountdown]);

  // Validate Iranian mobile phone number
  const validatePhone = (number) => {
    const cleaned = number.replace(/\s+/g, '');
    const regex = /^09\d{9}$/;
    return regex.test(cleaned);
  };

  // Step 1: Submit Phone Number
  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    setPhoneError('');

    const cleanedPhone = phoneNumber.trim();

    if (!cleanedPhone) {
      setPhoneError('لطفاً شماره تلفن همراه را وارد کنید.');
      return;
    }

    if (!validatePhone(cleanedPhone)) {
      setPhoneError('شماره همراه باید ۱۱ رقم و با ۰۹ آغاز شود (مانند ۰۹۱۲۳۴۵۶۷۸۹)');
      return;
    }

    setIsLoading(true);

    // Simulate SMS dispatch delay
    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
      setResendCountdown(60);
      setCanResend(false);
    }, 600);
  };

  // Step 2: Handle OTP digit input with auto-advance
  const handleOtpChange = (index, value) => {
    const cleanedValue = value.replace(/\D/g, '');
    const newOtp = [...otp];
    newOtp[index] = cleanedValue.slice(-1);
    setOtp(newOtp);

    // Auto-advance to next input
    if (cleanedValue && index < 3) {
      otpRefs[index + 1]?.current?.focus();
    }

    // Auto-submit if completed
    if (cleanedValue && index === 3) {
      const fullCode = newOtp.join('');
      if (fullCode.length === 4) {
        verifyOtpCode(fullCode);
      }
    }
  };

  // Handle Backspace navigation across inputs
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        otpRefs[index - 1]?.current?.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
      } else {
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
      }
    } else if (e.key === 'ArrowRight' && index > 0) {
      otpRefs[index - 1]?.current?.focus();
    } else if (e.key === 'ArrowLeft' && index < 3) {
      otpRefs[index + 1]?.current?.focus();
    }
  };

  // Handle pasting full 4-digit code
  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().replace(/\D/g, '');
    if (!pasteData) return;

    const digits = pasteData.slice(0, 4).split('');
    const newOtp = ['', '', '', ''];

    digits.forEach((digit, idx) => {
      if (idx < 4) newOtp[idx] = digit;
    });

    setOtp(newOtp);

    const focusIndex = Math.min(digits.length, 3);
    otpRefs[focusIndex]?.current?.focus();

    if (digits.length >= 4) {
      verifyOtpCode(newOtp.join(''));
    }
  };

  // Verify OTP and redirect based on user role
  const verifyOtpCode = (codeToVerify) => {
    const code = codeToVerify || otp.join('');
    if (code.length < 4) return;

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);

      const cleanedPhone = phoneNumber.trim();

      // Check against mock test accounts
      let matchedProfile = null;
      if (cleanedPhone === TEST_PROFILES.patient.phone) {
        matchedProfile = TEST_PROFILES.patient;
      } else if (cleanedPhone === TEST_PROFILES.doctor.phone) {
        matchedProfile = TEST_PROFILES.doctor;
      } else if (cleanedPhone === TEST_PROFILES.admin.phone) {
        matchedProfile = TEST_PROFILES.admin;
      }

      if (matchedProfile) {
        setSession({
          isLoggedIn: true,
          name: matchedProfile.name,
          role: matchedProfile.role,
          phone: matchedProfile.phone,
          avatar: matchedProfile.avatar,
        });
        setSuccessMessage(`در حال انتقال به ${matchedProfile.subtitle}...`);
        setTimeout(() => {
          navigateTo(matchedProfile.destination);
        }, 500);
      } else {
        // Generic patient user
        const genericUser = {
          isLoggedIn: true,
          name: 'کاربر گرامی (بیمار)',
          role: 'patient',
          phone: cleanedPhone,
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
        };
        setSession(genericUser);
        setSuccessMessage('در حال انتقال به پنل بیمار...');
        setTimeout(() => {
          navigateTo('/patient/dashboard');
        }, 500);
      }
    }, 800);
  };

  // Quick instant login via Test Profile modal
  const handleInstantLoginAsTestProfile = (roleKey) => {
    const profile = TEST_PROFILES[roleKey];
    setIsTestModalOpen(false);
    setIsSuccess(true);
    setSuccessMessage(`در حال ورود به عنوان ${profile.title}...`);

    setSession({
      isLoggedIn: true,
      name: profile.name,
      role: profile.role,
      phone: profile.phone,
      avatar: profile.avatar,
    });

    setTimeout(() => {
      navigateTo(profile.destination);
    }, 400);
  };

  // Handle manual OTP form submit
  const handleOtpSubmit = (e) => {
    e.preventDefault();
    verifyOtpCode(otp.join(''));
  };

  // Resend code action
  const handleResendCode = () => {
    if (!canResend) return;
    setOtp(['', '', '', '']);
    setResendCountdown(60);
    setCanResend(false);
    otpRefs[0]?.current?.focus();
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -right-24 w-96 h-96 bg-emerald-100/50 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-24 w-96 h-96 bg-teal-100/40 rounded-full blur-3xl" />
      </div>

      {/* Main Login Card */}
      <div className="relative z-10 bg-white w-full max-w-md p-7 sm:p-9 rounded-3xl shadow-[0_16px_40px_rgba(0,0,0,0.06)] border border-slate-100">
        {/* Top Header / Branding */}
        <div className="text-center mb-7">
          <div className="flex justify-center mb-3.5">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt="پناه - سامانه پزشکی از راه دور سالمندان"
              className="h-14 sm:h-16 w-auto object-contain"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith('/logo.png')) {
                  e.currentTarget.src = '/logo.png';
                }
              }}
            />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            ورود به سامانه پناه
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1.5 font-medium leading-relaxed">
            جهت دسترسی به خدمات و پرونده پزشکی، شماره تلفن همراه خود را وارد کنید
          </p>
        </div>

        {/* Success Confirmation State */}
        {isSuccess ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-black text-slate-900">
              ورود با موفقیت انجام شد
            </h2>
            <p className="text-sm text-slate-600 font-medium">
              {successMessage}
            </p>
          </div>
        ) : step === 'phone' ? (
          /* STEP 1: Phone Number Input */
          <form onSubmit={handlePhoneSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="phone-input"
                className="block text-xs sm:text-sm font-bold text-slate-800 mb-2"
              >
                شماره تلفن همراه
              </label>

              <div className="relative">
                <input
                  id="phone-input"
                  ref={phoneInputRef}
                  type="tel"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="۰۹xxxxxxxxx"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (phoneError) setPhoneError('');
                  }}
                  className="w-full h-13 px-4 pl-11 text-lg font-bold rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 placeholder:text-sm placeholder:font-normal focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 outline-none transition-all shadow-xs"
                />
                <Phone className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {phoneError && (
                <p className="text-xs text-rose-600 font-medium mt-2 flex items-center gap-1">
                  <span>•</span>
                  <span>{phoneError}</span>
                </p>
              )}
            </div>

            {/* Primary CTA Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-800 text-white text-base font-semibold shadow-lg shadow-emerald-900/15 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:pointer-events-none"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>در حال ارسال کد تایید...</span>
                </>
              ) : (
                <>
                  <span>دریافت کد تایید یکبار مصرف</span>
                  <ArrowLeft className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* STEP 2: 4-digit OTP Input */
          <form onSubmit={handleOtpSubmit} className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-xs sm:text-sm font-bold text-slate-800">
                    کد تایید ۴ رقمی
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    کد ارسال‌شده به شماره{' '}
                    <span className="font-bold text-slate-800 dir-ltr inline-block">
                      {toPersianDigits(phoneNumber)}
                    </span>
                  </div>
                </div>

                {/* Back button to change phone number */}
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setOtp(['', '', '', '']);
                  }}
                  className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>ویرایش شماره</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 4 Square OTP Inputs with Auto-Advance */}
              <div className="flex items-center justify-center gap-3 dir-ltr my-6" onPaste={handleOtpPaste}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={otpRefs[index]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className="w-14 h-14 text-center text-2xl font-black rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 outline-none transition-all shadow-xs"
                  />
                ))}
              </div>

              {/* Resend Code Timer */}
              <div className="text-center text-xs">
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="text-emerald-700 hover:text-emerald-800 font-bold transition-colors cursor-pointer"
                  >
                    ارسال مجدد کد تایید
                  </button>
                ) : (
                  <span className="text-slate-400 font-medium">
                    ارسال مجدد کد تا {toPersianDigits(resendCountdown)} ثانیه دیگر
                  </span>
                )}
              </div>
            </div>

            {/* Verify CTA */}
            <button
              type="submit"
              disabled={isLoading || otp.join('').length < 4}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-800 text-white text-base font-semibold shadow-lg shadow-emerald-900/15 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>در حال بررسی کد...</span>
                </>
              ) : (
                <>
                  <span>تایید و ورود به سامانه</span>
                  <KeyRound className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Subtle Test Profile Trigger */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={() => setIsTestModalOpen(true)}
            className="text-xs text-slate-500 hover:text-emerald-700 underline underline-offset-4 font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
            <span>ورود سریع با حساب‌های آزمایشی (نسخه دمو)</span>
          </button>

          <button
            type="button"
            onClick={handleGoHome}
            className="text-xs text-slate-400 hover:text-slate-700 transition-colors inline-flex items-center gap-1 cursor-pointer font-medium p-1 rounded-lg"
          >
            <span>بازگشت به صفحه اصلی</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Test Profiles Glassmorphic Modal Dialog */}
      {isTestModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="انتخاب حساب آزمایشی دمو"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsTestModalOpen(false)}
        >
          <div
            className="relative bg-white/95 backdrop-blur-md rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200/90 shadow-2xl space-y-5 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">
                    ورود سریع با حساب‌های آزمایشی
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    جهت بررسی امکانات نسخه دمو پناه، یکی از نقش‌ها را انتخاب کنید
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTestModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Test Profile Options */}
            <div className="space-y-3">
              {/* Profile 1: Patient */}
              <button
                type="button"
                onClick={() => handleInstantLoginAsTestProfile('patient')}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/90 bg-white hover:bg-emerald-50/70 hover:border-emerald-300 text-right transition-all group cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Heart className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 group-hover:text-emerald-900">
                        {TEST_PROFILES.patient.title}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                        بیمار
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      پیش‌فرض: {TEST_PROFILES.patient.phone} • یادآور دارو و ویزیت آنلاین
                    </div>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-slate-400 group-hover:text-emerald-700 group-hover:-translate-x-1 transition-all" />
              </button>

              {/* Profile 2: Doctor */}
              <button
                type="button"
                onClick={() => handleInstantLoginAsTestProfile('doctor')}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/90 bg-white hover:bg-teal-50/70 hover:border-teal-300 text-right transition-all group cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Stethoscope className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 group-hover:text-teal-900">
                        {TEST_PROFILES.doctor.title}
                      </span>
                      <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200/60">
                        پزشک متخصص
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      پیش‌فرض: {TEST_PROFILES.doctor.phone} • میز کار بالینی و ویزیت تصویری
                    </div>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-slate-400 group-hover:text-teal-700 group-hover:-translate-x-1 transition-all" />
              </button>

              {/* Profile 3: Admin */}
              <button
                type="button"
                onClick={() => handleInstantLoginAsTestProfile('admin')}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/90 bg-white hover:bg-slate-100 hover:border-slate-400 text-right transition-all group cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 group-hover:text-slate-950">
                        {TEST_PROFILES.admin.title}
                      </span>
                      <span className="text-[10px] font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-300">
                        مدیر سامانه
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      پیش‌فرض: {TEST_PROFILES.admin.phone} • مدیریت پلتفرم و گزارش‌ها
                    </div>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-slate-400 group-hover:text-slate-800 group-hover:-translate-x-1 transition-all" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
