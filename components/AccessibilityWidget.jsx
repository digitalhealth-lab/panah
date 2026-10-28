"use client";

import React, { useState, useEffect, useRef } from "react";
import { Type, RotateCcw, Check, X, Sparkles } from "lucide-react";

const STORAGE_KEY = "user_font_scale";

const FONT_SCALES = [
  {
    id: "normal",
    label: "عادی",
    sublabel: "پیشفرض (۱۶ پیکسل)",
    percentage: "100%",
    sizePx: "16px",
    className: "text-scale-normal",
    sample: "A",
    sampleClass: "text-sm font-medium",
  },
  {
    id: "large",
    label: "بزرگ",
    sublabel: "بزرگنمایی (۱۸ پیکسل)",
    percentage: "112.5%",
    sizePx: "18px",
    className: "text-scale-lg",
    sample: "A+",
    sampleClass: "text-base font-bold",
  },
  {
    id: "extra-large",
    label: "خیلی بزرگ",
    sublabel: "حداکثر خوانایی (۲۰ پیکسل)",
    percentage: "125%",
    sizePx: "20px",
    className: "text-scale-xl",
    sample: "A++",
    sampleClass: "text-lg font-black",
  },
];

export default function AccessibilityWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentScale, setCurrentScale] = useState("normal");
  const popoverRef = useRef(null);
  const buttonRef = useRef(null);

  // Apply scaling to document root
  const applyFontScale = (scaleId) => {
    const scaleConfig =
      FONT_SCALES.find((s) => s.id === scaleId) || FONT_SCALES[0];

    if (typeof document !== "undefined") {
      document.documentElement.style.fontSize = scaleConfig.percentage;

      // Update CSS classes
      FONT_SCALES.forEach((s) => {
        document.documentElement.classList.remove(s.className);
      });
      document.documentElement.classList.add(scaleConfig.className);
      document.documentElement.setAttribute("data-font-scale", scaleConfig.id);
    }

    try {
      localStorage.setItem(STORAGE_KEY, scaleId);
    } catch {
      // Ignore storage errors in restricted contexts
    }

    setCurrentScale(scaleId);
  };

  // Initialize from storage on mount
  useEffect(() => {
    try {
      const savedScale = localStorage.getItem(STORAGE_KEY);
      if (savedScale && FONT_SCALES.some((s) => s.id === savedScale)) {
        applyFontScale(savedScale);
      } else {
        applyFontScale("normal");
      }
    } catch {
      applyFontScale("normal");
    }
  }, []);

  // Handle click outside and Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const activeScaleObj =
    FONT_SCALES.find((s) => s.id === currentScale) || FONT_SCALES[0];

  return (
    <aside
      aria-label="ابزار دسترسی‌پذیری و تنظیم اندازه قلم"
      className="fixed bottom-6 left-6 z-50 select-none print:hidden"
      dir="rtl">
      {/* Popover Panel */}
      {isOpen && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-modal="false"
          aria-label="اندازه قلم و خوانایی"
          className="absolute bottom-16 left-0 mb-2 w-72 bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-2xl rounded-2xl p-4 space-y-3 text-right transition-all animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Type className="w-4 h-4" />
              </span>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">
                  اندازه قلم و خوانایی
                </h3>
                <p className="text-[11px] text-slate-500">
                  مناسب‌سازی بصری برای سالمندان
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="بستن پنجره تنظیمات قلم">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Current Scale Badge */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs">
            <span className="text-slate-500 font-medium">حالت فعلی:</span>
            <span className="font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-md">
              {activeScaleObj.label} ({activeScaleObj.percentage})
            </span>
          </div>

          {/* 3 Preset Size Options */}
          <div
            className="space-y-1.5"
            role="radiogroup"
            aria-label="انتخاب اندازه قلم">
            {FONT_SCALES.map((scale) => {
              const isSelected = scale.id === currentScale;
              return (
                <button
                  key={scale.id}
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => applyFontScale(scale.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-right cursor-pointer ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-50/80 text-emerald-950 shadow-xs ring-1 ring-emerald-500/30"
                      : "border-slate-200/80 bg-white hover:bg-slate-50 text-slate-700 hover:border-slate-300"
                  }`}>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                        isSelected
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "border-slate-300 bg-white"
                      }`}>
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <div>
                      <div className="font-bold text-sm leading-tight text-slate-900">
                        {scale.label}
                      </div>
                      <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                        {scale.sublabel}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`w-9 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                      isSelected
                        ? "bg-emerald-100/80 border-emerald-200 text-emerald-800"
                        : "bg-slate-100/80 border-slate-200 text-slate-600"
                    } ${scale.sampleClass}`}>
                    {scale.sample}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Reset Button */}
          <div className="pt-1 border-t border-slate-100">
            <button
              onClick={() => applyFontScale("normal")}
              disabled={currentScale === "normal"}
              className={`w-full py-2 px-3 text-xs font-medium rounded-xl transition-all flex items-center justify-center gap-1.5 border ${
                currentScale === "normal"
                  ? "text-slate-400 bg-slate-50 border-slate-100 cursor-not-allowed"
                  : "text-slate-700 hover:text-emerald-800 bg-slate-100/80 hover:bg-emerald-50/80 border-slate-200/80 hover:border-emerald-200 cursor-pointer shadow-2xs"
              }`}>
              <RotateCcw className="w-3.5 h-3.5" />
              <span>بازنشانی به حالت پیشفرض</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="تنظیم اندازه قلم"
        title="تنظیم اندازه قلم"
        className="group relative bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white shadow-xl p-3.5 flex items-center justify-center gap-2 rounded-full border-2 border-white focus:outline-none focus:ring-4 focus:ring-emerald-200 transition-all cursor-pointer">
        <div className="flex items-center gap-1 font-bold">
          <Type className="w-5 h-5 shrink-0" />
          <span className="text-xs font-black bg-white/20 px-1 py-0.5 rounded leading-none">
            {activeScaleObj.sample}
          </span>
        </div>

        {/* Tooltip / Badge on Hover */}
        <span className="pointer-events-none absolute bottom-full mb-2.5 left-0 whitespace-nowrap bg-slate-900/95 text-white text-xs font-medium px-3 py-1.5 rounded-xl shadow-lg opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-emerald-400" />
          <span>تنظیم اندازه قلم</span>
        </span>
      </button>
    </aside>
  );
}
