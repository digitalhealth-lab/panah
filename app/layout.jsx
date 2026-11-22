import './globals.css';
import AccessibilityWidget from '../components/AccessibilityWidget.jsx';

export const metadata = {
  title: 'پناه | سامانه مشاوره آنلاین و مراقبت سلامت سالمندان',
  description:
    'پلتفرم تله‌مدیسین و پایش سلامت سالمندان با فونت ایران‌سنس، رابط کاربری درشت‌خط و دسترسی آسان به پزشکان متخصص',
  keywords: ['تله‌مدیسین', 'سالمندان', 'مشاوره آنلاین', 'پزشک خانواده', 'پایش دارو'],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" className="font-sans">
      <head>
        <meta charSet="utf-8" />
        <meta name="theme-color" content="#0f766e" />
        {/* Fallback web font loading for systems without local IRANSansXFaNum */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body dir="rtl" className="min-h-screen bg-[#fcfcfb] text-slate-900 font-sans antialiased selection:bg-teal-100 selection:text-teal-900">
        <div className="relative flex min-h-screen flex-col">
          {children}
        </div>
        <AccessibilityWidget />
      </body>
    </html>
  );
}
