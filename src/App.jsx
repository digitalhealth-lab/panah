import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import LandingPage from './pages/LandingPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import LoginPage from '../app/login/page.jsx';
import DoctorDashboard from '../app/doctor/dashboard/page.jsx';
import AdminDashboard from '../app/admin/dashboard/page.jsx';
import PatientDashboard from '../app/patient/dashboard/page.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Pages with Shared Header & Footer */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/doctors/:id" element={<DoctorProfilePage />} />
        </Route>

        {/* Auth Pages (No Header / Footer) */}
        <Route path="/login" element={<LoginPage />} />

        {/* Panel Routes (Dedicated Dashboard Layout) */}
        <Route path="/dashboard/*" element={<DashboardLayout />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/patient/dashboard" element={<PatientDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
