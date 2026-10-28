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
import AccessibilityWidget from '../components/AccessibilityWidget.jsx';
import { getSession } from './utils/auth';

/**
 * Route guard to prevent unauthenticated access and back-navigation into protected panels
 */
function ProtectedRoute({ allowedRole, children }) {
  const session = getSession();

  if (!session || !session.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && session.role !== allowedRole) {
    if (session.role === 'patient') return <Navigate to="/patient/dashboard" replace />;
    if (session.role === 'doctor') return <Navigate to="/doctor/dashboard" replace />;
    if (session.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}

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
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />

        {/* Doctor Panel Routes wrapped in DoctorLayout & ProtectedRoute */}
        <Route path="/doctor" element={<Navigate to="/doctor/dashboard" replace />} />
        <Route path="/doctor/dashboard" element={<ProtectedRoute allowedRole="doctor"><DoctorLayout><DoctorDashboard /></DoctorLayout></ProtectedRoute>} />
        <Route path="/doctor/appointments" element={<ProtectedRoute allowedRole="doctor"><DoctorLayout><DoctorAppointmentsPage /></DoctorLayout></ProtectedRoute>} />
        <Route path="/doctor/patients" element={<ProtectedRoute allowedRole="doctor"><DoctorLayout><DoctorPatientsPage /></DoctorLayout></ProtectedRoute>} />
        <Route path="/doctor/prescriptions" element={<ProtectedRoute allowedRole="doctor"><DoctorLayout><DoctorPrescriptionsPage /></DoctorLayout></ProtectedRoute>} />
        <Route path="/doctor/consultations" element={<ProtectedRoute allowedRole="doctor"><DoctorLayout><DoctorConsultationsPage /></DoctorLayout></ProtectedRoute>} />
        <Route path="/doctor/financials" element={<ProtectedRoute allowedRole="doctor"><DoctorLayout><DoctorFinancialsPage /></DoctorLayout></ProtectedRoute>} />
        <Route path="/doctor/services" element={<ProtectedRoute allowedRole="doctor"><DoctorLayout><DoctorServicesPage /></DoctorLayout></ProtectedRoute>} />
        <Route path="/doctor/reviews" element={<ProtectedRoute allowedRole="doctor"><DoctorLayout><DoctorReviewsPage /></DoctorLayout></ProtectedRoute>} />
        <Route path="/doctor/settings" element={<ProtectedRoute allowedRole="doctor"><DoctorLayout><DoctorSettingsPage /></DoctorLayout></ProtectedRoute>} />

        {/* Admin Command Center Routes wrapped in AdminLayout & ProtectedRoute */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminDashboard /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminAnalyticsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/doctors" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminDoctorsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/patients" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminPatientsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/roles" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminRolesPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/appointments" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminAppointmentsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/prescriptions" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminPrescriptionsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/content" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminContentPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/finance" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminFinancePage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/tickets" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminTicketsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute allowedRole="admin"><AdminLayout><AdminSettingsPage /></AdminLayout></ProtectedRoute>} />

        {/* Patient Panel Routes wrapped in PatientLayout & ProtectedRoute */}
        <Route path="/patient" element={<Navigate to="/patient/dashboard" replace />} />
        <Route path="/patient/dashboard" element={<ProtectedRoute allowedRole="patient"><PatientLayout><PatientDashboard /></PatientLayout></ProtectedRoute>} />
        <Route path="/patient/medications" element={<ProtectedRoute allowedRole="patient"><PatientLayout><PatientMedicationsPage /></PatientLayout></ProtectedRoute>} />
        <Route path="/patient/appointments" element={<ProtectedRoute allowedRole="patient"><PatientLayout><PatientAppointmentsPage /></PatientLayout></ProtectedRoute>} />
        <Route path="/patient/records" element={<ProtectedRoute allowedRole="patient"><PatientLayout><PatientRecordsPage /></PatientLayout></ProtectedRoute>} />
        <Route path="/patient/settings" element={<ProtectedRoute allowedRole="patient"><PatientLayout><PatientSettingsPage /></PatientLayout></ProtectedRoute>} />
      </Routes>
      <AccessibilityWidget />
    </BrowserRouter>
  );
}
