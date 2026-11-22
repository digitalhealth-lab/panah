"use client";

import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  Users,
  CalendarDays,
  Sparkles,
} from 'lucide-react';
import { toPersianDigits } from '../../../src/utils/formatters';
import {
  AppointmentService,
  APPOINTMENTS_UPDATED_EVENT,
} from '../../../src/services/appointmentService';
import AppointmentsListTab from '../../../src/components/doctor/appointments/AppointmentsListTab';
import DoctorScheduleTab from '../../../src/components/doctor/appointments/DoctorScheduleTab';
import AppointmentsCalendarTab from '../../../src/components/doctor/appointments/AppointmentsCalendarTab';
import AppointmentDetailModal from '../../../src/components/doctor/appointments/AppointmentDetailModal';
import RescheduleModal from '../../../src/components/doctor/appointments/RescheduleModal';
import CancelAppointmentModal from '../../../src/components/doctor/appointments/CancelAppointmentModal';
import SetNewSlotsModal from '../../../src/components/doctor/appointments/SetNewSlotsModal';
import BlockedPeriodModal from '../../../src/components/doctor/appointments/BlockedPeriodModal';
import { getSession } from '../../../src/utils/auth';

export default function DoctorAppointmentsPage() {
  const session = getSession();
  const doctorId = session?.doctorId || 'doc-001';

  // Active Tab: 'appointments' | 'schedule' | 'calendar'
  const [activeTab, setActiveTab] = useState('appointments');

  // Appointments state
  const [appointments, setAppointments] = useState(() => {
    try {
      return AppointmentService.getAppointments(doctorId, { timeframe: 'all' });
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  // Modals state
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isNewSlotModalOpen, setIsNewSlotModalOpen] = useState(false);
  const [isBlockedModalOpen, setIsBlockedModalOpen] = useState(false);

  // Load appointments from service
  const loadAppointments = useCallback(async () => {
    try {
      await AppointmentService.init(doctorId);
      const list = AppointmentService.getAppointments(doctorId, { timeframe: 'all' });
      setAppointments(list);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setIsLoading(false);
    }
  }, [doctorId]);

  // Initial load and event listeners for real-time reactivity
  useEffect(() => {
    let isMounted = true;

    // Load initial data on mount (strictly idempotent)
    AppointmentService.init(doctorId)
      .then(() => {
        if (!isMounted) return;
        const list = AppointmentService.getAppointments(doctorId, { timeframe: 'all' });
        setAppointments((prev) => {
          if (
            prev.length === list.length &&
            prev.every((p, idx) => p.id === list[idx]?.id && p.status === list[idx]?.status)
          ) {
            return prev;
          }
          return list;
        });
      })
      .catch((err) => console.error('Failed to init appointments:', err));

    const handleUpdate = () => {
      if (!isMounted) return;
      try {
        const list = AppointmentService.getAppointments(doctorId, { timeframe: 'all' });
        setAppointments((prev) => {
          if (
            prev.length === list.length &&
            prev.every((p, idx) => p.id === list[idx]?.id && p.status === list[idx]?.status)
          ) {
            return prev;
          }
          return list;
        });
      } catch (err) {
        console.error('Failed to update appointments from cache:', err);
      }
    };

    window.addEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener(APPOINTMENTS_UPDATED_EVENT, handleUpdate);
    };
  }, [doctorId]);

  // Handlers for modal interactions
  const handleOpenDetails = (apt) => {
    setSelectedAppointment(apt);
    setIsDetailModalOpen(true);
  };

  const handleOpenReschedule = (apt) => {
    setSelectedAppointment(apt);
    setIsRescheduleModalOpen(true);
  };

  const handleOpenCancel = (apt) => {
    setSelectedAppointment(apt);
    setIsCancelModalOpen(true);
  };

  const handleStatusChange = (appointmentId, newStatus) => {
    AppointmentService.updateAppointmentStatus(appointmentId, newStatus);
    loadAppointments();
    if (selectedAppointment && selectedAppointment.id === appointmentId) {
      setSelectedAppointment(AppointmentService.getAppointmentById(appointmentId));
    }
  };

  // Today's appointment count for badge
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayCount = appointments.filter(
    (a) => a.date === todayStr && a.status !== 'cancelled'
  ).length;

  return (
    <div className="space-y-6 font-rokh text-slate-900 pb-12">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            تقویم و نوبت‌های مشاوره
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            مدیریت کامل برنامه کاری، تعیین ساعات حضور، ایجاد زمان‌های آزاد و مدیریت نوبت‌های بیماران
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewSlotModalOpen(true)}
          className="h-10 px-4 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>تنظیم ساعات خالی جدید</span>
        </button>
      </div>

      {/* 2. Main Module Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 overflow-x-auto pb-px">
        <button
          type="button"
          onClick={() => setActiveTab('appointments')}
          className={`h-11 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'appointments'
              ? 'border-teal-800 text-teal-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>نوبت‌های من</span>
          {todayCount > 0 && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'appointments'
                  ? 'bg-teal-100 text-teal-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {toPersianDigits(todayCount)} امروز
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`h-11 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'schedule'
              ? 'border-teal-800 text-teal-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>برنامه کاری و ساعات حضور</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          className={`h-11 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'calendar'
              ? 'border-teal-800 text-teal-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>تقویم نوبت‌ها</span>
        </button>
      </div>

      {/* 3. Tab Contents */}
      {activeTab === 'appointments' && (
        <AppointmentsListTab
          appointments={appointments}
          onOpenDetails={handleOpenDetails}
          onOpenReschedule={handleOpenReschedule}
          onOpenCancel={handleOpenCancel}
          onStatusChange={handleStatusChange}
        />
      )}

      {activeTab === 'schedule' && (
        <DoctorScheduleTab
          doctorId={doctorId}
          onOpenNewSlotModal={() => setIsNewSlotModalOpen(true)}
          onOpenBlockedModal={() => setIsBlockedModalOpen(true)}
        />
      )}

      {activeTab === 'calendar' && (
        <AppointmentsCalendarTab
          doctorId={doctorId}
          appointments={appointments}
          onOpenDetails={handleOpenDetails}
          onOpenReschedule={handleOpenReschedule}
          onOpenCancel={handleOpenCancel}
          onOpenNewSlotModal={() => setIsNewSlotModalOpen(true)}
        />
      )}

      {/* 4. MODALS */}

      {/* Appointment Details Modal */}
      <AppointmentDetailModal
        appointment={selectedAppointment}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedAppointment(null);
        }}
        onStatusChange={handleStatusChange}
        onRescheduleClick={(apt) => {
          setIsDetailModalOpen(false);
          handleOpenReschedule(apt);
        }}
        onCancelClick={(apt) => {
          setIsDetailModalOpen(false);
          handleOpenCancel(apt);
        }}
      />

      {/* Reschedule Modal */}
      <RescheduleModal
        appointment={selectedAppointment}
        isOpen={isRescheduleModalOpen}
        onClose={() => {
          setIsRescheduleModalOpen(false);
          setSelectedAppointment(null);
        }}
        onRescheduled={() => {
          loadAppointments();
        }}
      />

      {/* Cancel Modal */}
      <CancelAppointmentModal
        appointment={selectedAppointment}
        isOpen={isCancelModalOpen}
        onClose={() => {
          setIsCancelModalOpen(false);
          setSelectedAppointment(null);
        }}
        onCancelled={() => {
          loadAppointments();
        }}
      />

      {/* Set New Slots Modal (Triggered by Header Button) */}
      <SetNewSlotsModal
        doctorId={doctorId}
        isOpen={isNewSlotModalOpen}
        onClose={() => setIsNewSlotModalOpen(false)}
        onSlotsCreated={() => {
          loadAppointments();
        }}
        onSwitchToWeeklySchedule={() => {
          setActiveTab('schedule');
        }}
      />

      {/* Blocked Period / Holiday Modal */}
      <BlockedPeriodModal
        doctorId={doctorId}
        isOpen={isBlockedModalOpen}
        onClose={() => setIsBlockedModalOpen(false)}
        onBlockedPeriodAdded={() => {
          loadAppointments();
        }}
      />
    </div>
  );
}
