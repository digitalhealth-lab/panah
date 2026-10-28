import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import DoctorDashboard from '../../app/doctor/dashboard/page.jsx';
import AdminDashboard from '../../app/admin/dashboard/page.jsx';
import PatientDashboard from '../../app/patient/dashboard/page.jsx';
import { Heart, Home, LogOut } from 'lucide-react';

export default function DashboardLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans" dir="rtl">
      {/* Quick Dashboard Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 group">
              <img
                src={`${import.meta.env.BASE_URL}logo.png`}
                alt="پناه"
                className="h-9 w-auto object-contain shrink-0 group-hover:scale-105 transition-transform"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith('/logo.png')) {
                    e.currentTarget.src = '/logo.png';
                  }
                }}
              />
              <span className="font-black text-lg text-slate-900">پناه</span>
            </Link>
            <span className="text-slate-300">|</span>
            <span className="text-xs sm:text-sm font-bold text-teal-800">سامانه خدمات بالینی سالمندان</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/dashboard/patient"
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                location.pathname.includes('patient') || location.pathname === '/dashboard' || location.pathname === '/dashboard/'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              داشبورد بیمار
            </Link>
            <Link
              to="/dashboard/doctor"
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                location.pathname.includes('doctor')
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              داشبورد پزشک
            </Link>
            <Link
              to="/dashboard/admin"
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                location.pathname.includes('admin')
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              پنل مدیریت
            </Link>

            <Link
              to="/"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              title="خروج به صفحه اصلی"
            >
              <LogOut className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main>
        <Routes>
          <Route path="doctor" element={<DoctorDashboard />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="patient" element={<PatientDashboard />} />
          <Route path="*" element={<PatientDashboard />} />
        </Routes>
      </main>
    </div>
  );
}
