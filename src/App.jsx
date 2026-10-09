import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import LandingPage from './pages/LandingPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import DoctorsListPage from './pages/DoctorsListPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import ArticlesListPage from './pages/ArticlesListPage';
import LoginPage from '../app/login/page.jsx';
import DoctorLayout from '../app/doctor/layout.jsx';
import DoctorDashboard from '../app/doctor/dashboard/page.jsx';
import DoctorAppointmentsPage from '../app/doctor/appointments/page.jsx';
import DoctorPatientsPage from '../app/doctor/patients/page.jsx';
import DoctorPrescriptionsPage from '../app/doctor/prescriptions/page.jsx';
import DoctorConsultationsPage from '../app/doctor/consultations/page.jsx';
import DoctorFinancialsPage from '../app/doctor/financials/page.jsx';
import DoctorServicesPage from '../app/doctor/services/page.jsx';
import DoctorReviewsPage from '../app/doctor/reviews/page.jsx';
import DoctorSettingsPage from '../app/doctor/settings/page.jsx';
import AdminLayout from '../app/admin/layout.jsx';
import AdminDashboard from '../app/admin/dashboard/page.jsx';
import AdminAnalyticsPage from '../app/admin/analytics/page.jsx';
import AdminDoctorsPage from '../app/admin/doctors/page.jsx';
import AdminPatientsPage from '../app/admin/patients/page.jsx';
import AdminRolesPage from '../app/admin/roles/page.jsx';
import AdminAppointmentsPage from '../app/admin/appointments/page.jsx';
import AdminPrescriptionsPage from '../app/admin/prescriptions/page.jsx';
import AdminContentPage from '../app/admin/content/page.jsx';
import AdminFinancePage from '../app/admin/finance/page.jsx';
import AdminTicketsPage from '../app/admin/tickets/page.jsx';
import AdminSettingsPage from '../app/admin/settings/page.jsx';
import PatientLayout from '../app/patient/layout.jsx';
import PatientDashboard from '../app/patient/dashboard/page.jsx';
import PatientMedicationsPage from '../app/patient/medications/page.jsx';
import PatientAppointmentsPage from '../app/patient/appointments/page.jsx';
import PatientRecordsPage from '../app/patient/records/page.jsx';
import PatientSettingsPage from '../app/patient/settings/page.jsx';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* Public Pages with Shared Header & Footer */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/doctors" element={<DoctorsListPage />} />
          <Route path="/doctors/:id" element={<DoctorProfilePage />} />
          <Route path="/articles/:id" element={<ArticleDetailPage />} />
          <Route path="/articles" element={<ArticlesListPage />} />
        </Route>

        {/* Auth Pages (No Header / Footer) */}
        <Route path="/login" element={<LoginPage />} />

        {/* Panel Routes (Dedicated Dashboard Layout) */}
        <Route path="/dashboard/*" element={<DashboardLayout />} />

        {/* Doctor Panel Routes wrapped in DoctorLayout */}
        <Route path="/doctor" element={<Navigate to="/doctor/dashboard" replace />} />
        <Route path="/doctor/dashboard" element={<DoctorLayout><DoctorDashboard /></DoctorLayout>} />
        <Route path="/doctor/appointments" element={<DoctorLayout><DoctorAppointmentsPage /></DoctorLayout>} />
        <Route path="/doctor/patients" element={<DoctorLayout><DoctorPatientsPage /></DoctorLayout>} />
        <Route path="/doctor/prescriptions" element={<DoctorLayout><DoctorPrescriptionsPage /></DoctorLayout>} />
        <Route path="/doctor/consultations" element={<DoctorLayout><DoctorConsultationsPage /></DoctorLayout>} />
        <Route path="/doctor/financials" element={<DoctorLayout><DoctorFinancialsPage /></DoctorLayout>} />
        <Route path="/doctor/services" element={<DoctorLayout><DoctorServicesPage /></DoctorLayout>} />
        <Route path="/doctor/reviews" element={<DoctorLayout><DoctorReviewsPage /></DoctorLayout>} />
        <Route path="/doctor/settings" element={<DoctorLayout><DoctorSettingsPage /></DoctorLayout>} />

        {/* Admin Command Center Routes wrapped in AdminLayout */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
        <Route path="/admin/analytics" element={<AdminLayout><AdminAnalyticsPage /></AdminLayout>} />
        <Route path="/admin/doctors" element={<AdminLayout><AdminDoctorsPage /></AdminLayout>} />
        <Route path="/admin/patients" element={<AdminLayout><AdminPatientsPage /></AdminLayout>} />
        <Route path="/admin/roles" element={<AdminLayout><AdminRolesPage /></AdminLayout>} />
        <Route path="/admin/appointments" element={<AdminLayout><AdminAppointmentsPage /></AdminLayout>} />
        <Route path="/admin/prescriptions" element={<AdminLayout><AdminPrescriptionsPage /></AdminLayout>} />
        <Route path="/admin/content" element={<AdminLayout><AdminContentPage /></AdminLayout>} />
        <Route path="/admin/finance" element={<AdminLayout><AdminFinancePage /></AdminLayout>} />
        <Route path="/admin/tickets" element={<AdminLayout><AdminTicketsPage /></AdminLayout>} />
        <Route path="/admin/settings" element={<AdminLayout><AdminSettingsPage /></AdminLayout>} />

        {/* Patient Panel Routes wrapped in PatientLayout */}
        <Route path="/patient" element={<Navigate to="/patient/dashboard" replace />} />
        <Route path="/patient/dashboard" element={<PatientLayout><PatientDashboard /></PatientLayout>} />
        <Route path="/patient/medications" element={<PatientLayout><PatientMedicationsPage /></PatientLayout>} />
        <Route path="/patient/appointments" element={<PatientLayout><PatientAppointmentsPage /></PatientLayout>} />
        <Route path="/patient/records" element={<PatientLayout><PatientRecordsPage /></PatientLayout>} />
        <Route path="/patient/settings" element={<PatientLayout><PatientSettingsPage /></PatientLayout>} />
      </Routes>
    </BrowserRouter>
  );
}
