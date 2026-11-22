import React from 'react';
import { Eye, Video, Volume2, Users, ShieldCheck, HeartHandshake, PhoneCall, Sparkles } from 'lucide-react';

export const SeniorFeatures: React.FC = () => {
  const features = [
    {
      icon: Eye,
      title: 'خطوط درشت و کنتراست عالی',
      description:
        'رنگ‌بندی ملایم و کنتراست استاندارد WCAG AAA؛ سالمند بدون زدن عینک یا خستگی چشم همه چیز را به وضوح می‌بیند.',
      color: 'teal',
    },
    {
      icon: Video,
      title: 'مشاوره ویدیویی با یک ضربه',
      description:
        'بدون نیاز به ساخت ایمیل، نصب فیلترشکن یا تنظیمات پیچیده. با لمس دکمه سبز، پزشک روی صفحه ظاهر می‌شود.',
      color: 'emerald',
    },
    {
      icon: Volume2,
      title: 'صدای رسا و پیام گویای فارسی',
      description:
        'برای سالمندان کم‌سواد یا کم‌بینا، ساعت و نام قرص با صدای فارسی و لحنی آرامش‌بخش قرائت می‌گردد.',
      color: 'amber',
    },
    {
      icon: Users,
      title: 'حضور و نظارت فرزندان',
      description:
        'فرزندان در شهر یا کشوری دیگر می‌توانند وضعیت مصرف دارو و گزارش فشار خون را به صورت زنده مشاهده کنند.',
      color: 'sky',
    },
    {
      icon: ShieldCheck,
      title: 'بدون رمز عبور سخت و پیچیده',
      description:
        'ورود با یک رمز یکبار مصرف ۴ رقمی پیامکی یا تشخیص چهره و اثر انگشت، بدون فراموش کردن گذرواژه‌ها.',
      color: 'teal',
    },
    {
      icon: PhoneCall,
      title: 'کلید اورژانس خانواده و ۱۱۵',
      description:
        'در هر نقطه از برنامه، دکمه قرمز تماس اضطراری در دسترس است و موقعیت را به فرزندان مخابره می‌کند.',
      color: 'rose',
    },
  ];

  return (
    <section id="features" className="py-16 md:py-24 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-teal-800">
            <span className="w-2 h-2 rounded-full bg-teal-600"></span>
            <span>ویژگی‌های طراحی دسترسی‌پذیر</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            سامانه‌ای که نیازهای جسمی و روحی سالمند را درک می‌کند
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            ما فناوری را برای پدربزرگ‌ها و مادربزرگ‌ها ساده کردیم، نه اینکه آن‌ها را مجبور به یادگیری
            پیچیدگی‌های کامپیوتری کنیم.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 sm:p-7 rounded-3xl bg-[#fbfbf9] border border-slate-200 hover:border-slate-300 transition-all space-y-4"
              >
                <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 text-teal-800 flex items-center justify-center shadow-2xs">
                  <Icon className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
