import React from 'react';
import { Heart, PhoneCall, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onSelectPortal: (portal: 'patient' | 'doctor' | 'admin') => void;
}

export const SeniorFooter: React.FC<FooterProps> = ({ onSelectPortal }) => {
  return (
    <footer
      className="bg-slate-900 text-slate-200 py-14 border-t border-slate-800 font-rokh"
      style={{ fontFamily: "'IRANSansXFaNum', 'IRANSansX', 'Vazirmatn', sans-serif" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-white p-1.5 rounded-xl shadow-xs shrink-0">
                <img
                  src={`${import.meta.env.BASE_URL}logo.png`}
                  alt="لوگوی پناه"
                  className="h-8 w-auto object-contain"
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith('/logo.png')) {
                      e.currentTarget.src = '/logo.png';
                    }
                  }}
                />
              </div>
              <span className="text-2xl font-black text-white">پناه</span>
            </div>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-lg">
              سامانه پزشکی از راه دور برای مشاوره و تبعیت دارویی سالمندان.
              توسعه‌یافته با تمرکز ویژه بر استانداردهای دسترسی‌پذیری و پشتیبانی از مسیر درمان کهنسالان.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-400 font-medium">
              <span>مرکز پشتیبانی سالمند: ۰۲۱-۸۸۹۹۰۰۰۰</span>
              <span>·</span>
              <span>مشاوره و تبعیت دارویی</span>
              <span>·</span>
              <span>ارتباط با پزشکان و متخصصان</span>
            </div>
          </div>

          <div>
            <div className="font-bold text-white text-base mb-4">درگاه‌های سامانه</div>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('patient')}
                  className="hover:text-teal-400 transition-colors"
                >
                  درگاه سالمند و بیمار (خط درشت)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('doctor')}
                  className="hover:text-sky-400 transition-colors"
                >
                  درگاه پزشک معالج (داشبورد بالینی)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('admin')}
                  className="hover:text-emerald-400 transition-colors"
                >
                  درگاه سرپرست خانواده و مدیریت
                </button>
              </li>
              <li>
                <a href="#med-demo" className="hover:text-white transition-colors">
                  جعبه داروی هوشمند
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-bold text-white text-base mb-4">شماره‌های اضطراری</div>
            <div className="space-y-3">
              <a
                href="tel:115"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>اورژانس ۱۱۵ (رایگان)</span>
              </a>
              <p className="text-xs text-slate-400 leading-normal">
                در صورت بروز هرگونه علائم حاد بالینی مانند درد قفسه سینه یا سرگیجه شدید،
                بلافاصله با ۱۱۵ تماس حاصل فرمایید.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>© ۱۴۰۵ پناه. تمامی حقوق مادی و معنوی محفوظ است.</div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-teal-500" />
              منطبق بر استاندارد WCAG ۲.۱ AAA
            </span>
            <span>·</span>
            <span>حریم خصوصی پزشکی بیمار</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
