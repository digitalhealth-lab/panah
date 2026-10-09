"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Loader2,
  ShieldCheck,
  Phone,
  KeyRound,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { toPersianDigits } from '@/src/utils/formatters';

// Mock user directory mapping phone numbers to roles and profiles
const MOCK_USERS = {
  '09121111111': { role: 'doctor', name: 'دکتر علیرضا صادقی' },
  '09999999999': { role: 'admin', name: 'مدیر کل سامانه' },
};

export default function LoginPage() {
  const router = useRouter();

  // Step state: 'phone' or 'otp'
  const [step, setStep] = useState('phone');

  // Input states
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);

  // Loading & status states
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // References for OTP auto-advance inputs
  const otpRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];
  const phoneInputRef = useRef(null);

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
    // Only accept numeric digits
    const cleanedValue = value.replace(/\D/g, '');

    // Handle single character
    const newOtp = [...otp];
    newOtp[index] = cleanedValue.slice(-1);
    setOtp(newOtp);

    // Auto-advance to the next input if a digit was entered
    if (cleanedValue && index < 3) {
      otpRefs[index + 1]?.current?.focus();
    }

    // Auto-submit if all 4 digits are completed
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
        // Current input is already empty, focus and clear the previous one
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

    // Simulate 1-second verification and authentication delay
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);

      const cleanedPhone = phoneNumber.trim();
      const matchedUser = MOCK_USERS[cleanedPhone];
      const role = matchedUser ? matchedUser.role : 'patient';

      // Redirect based on role
      setTimeout(() => {
        if (role === 'doctor') {
          router.push('/doctor/dashboard');
        } else if (role === 'admin') {
          router.push('/admin/dashboard');
        } else {
          router.push('/patient/dashboard');
        }
      }, 500);
    }, 1000);
  };

  // Handle manual OTP form submit
  const handleOtpSubmit = (e) => {
    e.preventDefault();
    verifyOtpCode(otp.join(''));
  };

  // Quick filler for testing mock accounts
  const handleQuickFill = (presetPhone) => {
    setPhoneNumber(presetPhone);
    setPhoneError('');
    phoneInputRef.current?.focus();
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
        <div className="absolute top-1/4 -right-24 w-96 h-96 bg-teal-100/50 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-24 w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl" />
      </div>

      {/* Main Login Card */}
      <div className="relative z-10 bg-white w-full max-w-md p-8 rounded-3xl shadow-[0_16px_40px_rgba(0,0,0,0.06)] border border-slate-100">
        
        {/* Top Header / Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-50 text-teal-800 mb-4 shadow-sm border border-teal-100/60">
            <ShieldCheck className="w-8 h-8 text-teal-700" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            ورود به پناه
          </h1>
          <p className="text-slate-500 text-sm mt-1.5 font-medium">
            سامانه جامع مراقبت و سلامت هوشمند سالمندان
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
              در حال انتقال به پیشخوان کاربری...
            </p>
          </div>
        ) : step === 'phone' ? (
          /* STEP 1: Phone Number Input */
          <form onSubmit={handlePhoneSubmit} className="space-y-6">
            <div>
              <label 
                htmlFor="phone-input" 
                className="block text-xs sm:text-sm font-bold text-slate-800 mb-2 flex items-center justify-between"
              >
                <span>شماره تلفن همراه</span>
                <span className="text-[11px] text-slate-400 font-normal">ورود امن بدون رمز عبور</span>
              </label>

              <div className="relative">
                <input
                  id="phone-input"
                  ref={phoneInputRef}
                  type="tel"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (phoneError) setPhoneError('');
                  }}
                  className="w-full h-14 px-4 pl-11 text-lg font-bold rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 placeholder:text-sm placeholder:font-normal focus:bg-white focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 outline-none transition-all shadow-sm"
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-800 text-white text-base font-semibold shadow-lg shadow-emerald-900/15 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:pointer-events-none"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>در حال ارسال کد...</span>
                </>
              ) : (
                <>
                  <span>دریافت کد تایید</span>
                  <ArrowLeft className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Quick Testing Mock Accounts */}
            <div className="pt-4 border-t border-slate-100">
              <div className="text-[11px] font-semibold text-slate-400 mb-2">
                حساب‌های تستی جهت بررسی نقش‌ها:
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill('09121111111')}
                  className="px-2 py-1.5 text-xs text-slate-700 bg-slate-50 hover:bg-teal-50 hover:text-teal-800 rounded-lg border border-slate-200/80 transition-colors text-center cursor-pointer font-medium"
                >
                  پزشک
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('09999999999')}
                  className="px-2 py-1.5 text-xs text-slate-700 bg-slate-50 hover:bg-teal-50 hover:text-teal-800 rounded-lg border border-slate-200/80 transition-colors text-center cursor-pointer font-medium"
                >
                  مدیر سامانه
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('09123456789')}
                  className="px-2 py-1.5 text-xs text-slate-700 bg-slate-50 hover:bg-teal-50 hover:text-teal-800 rounded-lg border border-slate-200/80 transition-colors text-center cursor-pointer font-medium"
                >
                  بیمار / فرزند
                </button>
              </div>
            </div>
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
                  className="text-xs text-teal-700 hover:text-teal-800 font-bold flex items-center gap-1 cursor-pointer transition-colors"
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
                    className="w-14 h-14 text-center text-2xl font-black rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 outline-none transition-all shadow-sm"
                  />
                ))}
              </div>

              {/* Resend Code Timer */}
              <div className="text-center text-xs">
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="text-teal-700 hover:text-teal-800 font-bold transition-colors cursor-pointer"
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

        {/* Footer info & return link */}
        <div className="mt-8 pt-4 border-t border-slate-100 text-center">
          <a
            href="/"
            className="text-xs text-slate-500 hover:text-teal-800 transition-colors inline-flex items-center gap-1.5"
          >
            <span>بازگشت به صفحه اصلی</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
