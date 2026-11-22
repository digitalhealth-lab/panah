import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Copy,
  CheckCircle2,
  AlertCircle,
  Video,
  Phone,
  Building2,
  MessageSquare,
  Award,
  Sparkles,
  Ban,
  CalendarOff,
  Save,
  Check,
  ChevronDown,
  Info,
  Zap,
} from 'lucide-react';
import { toPersianDigits, formatPrice } from '../../../utils/formatters';
import {
  AppointmentService,
  DEFAULT_VISIT_TYPES,
} from '../../../services/appointmentService';

export default function DoctorScheduleTab({
  doctorId = 'doc-001',
  onOpenNewSlotModal,
  onOpenBlockedModal,
}) {
  const [weeklySchedule, setWeeklySchedule] = useState(() =>
    AppointmentService.getWeeklySchedule(doctorId)
  );
  const [visitTypes, setVisitTypes] = useState(() =>
    AppointmentService.getVisitTypes(doctorId)
  );
  const [blockedPeriods, setBlockedPeriods] = useState(() =>
    AppointmentService.getBlockedPeriods(doctorId)
  );

  const [scheduleSaveSuccess, setScheduleSaveSuccess] = useState(false);
  const [typesSaveSuccess, setTypesSaveSuccess] = useState(false);
  const [generationMessage, setGenerationMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Toggle Day active / holiday
  const handleToggleDay = (dayIndex) => {
    const updated = weeklySchedule.map((day) => {
      if (day.dayIndex === dayIndex) {
        const nextEnabled = !day.enabled;
        // If enabling and has no slots, provide default slot
        const slots =
          nextEnabled && day.slots.length === 0
            ? [
                {
                  id: `slot-${dayIndex}-${Date.now()}`,
                  startTime: '09:00',
                  endTime: '13:00',
                  breakMinutes: 10,
                  allowedTypes: ['video', 'phone'],
                },
              ]
            : day.slots;
        return { ...day, enabled: nextEnabled, slots };
      }
      return day;
    });
    setWeeklySchedule(updated);
  };

  // Add a new time slot to a day
  const handleAddSlotToDay = (dayIndex) => {
    const updated = weeklySchedule.map((day) => {
      if (day.dayIndex === dayIndex) {
        const lastSlot = day.slots[day.slots.length - 1];
        let newStart = '16:00';
        let newEnd = '19:00';

        if (lastSlot) {
          const [lh] = lastSlot.endTime.split(':').map(Number);
          const nextH = Math.min(lh + 1, 20);
          newStart = `${String(nextH).padStart(2, '0')}:00`;
          newEnd = `${String(Math.min(nextH + 3, 23)).padStart(2, '0')}:00`;
        }

        return {
          ...day,
          enabled: true,
          slots: [
            ...day.slots,
            {
              id: `slot-${dayIndex}-${Date.now()}`,
              startTime: newStart,
              endTime: newEnd,
              breakMinutes: 10,
              allowedTypes: ['video', 'phone'],
            },
          ],
        };
      }
      return day;
    });
    setWeeklySchedule(updated);
  };

  // Remove a time slot from a day
  const handleRemoveSlotFromDay = (dayIndex, slotId) => {
    const updated = weeklySchedule.map((day) => {
      if (day.dayIndex === dayIndex) {
        const filtered = day.slots.filter((s) => s.id !== slotId);
        return {
          ...day,
          slots: filtered,
          enabled: filtered.length > 0 ? day.enabled : false,
        };
      }
      return day;
    });
    setWeeklySchedule(updated);
  };

  // Update a slot's time or break
  const handleUpdateSlot = (dayIndex, slotId, field, val) => {
    const updated = weeklySchedule.map((day) => {
      if (day.dayIndex === dayIndex) {
        return {
          ...day,
          slots: day.slots.map((s) => {
            if (s.id === slotId) {
              return { ...s, [field]: val };
            }
            return s;
          }),
        };
      }
      return day;
    });
    setWeeklySchedule(updated);
  };

  // Toggle allowed visit type inside a slot
  const handleToggleSlotType = (dayIndex, slotId, typeKey) => {
    const updated = weeklySchedule.map((day) => {
      if (day.dayIndex === dayIndex) {
        return {
          ...day,
          slots: day.slots.map((s) => {
            if (s.id === slotId) {
              const types = s.allowedTypes || [];
              const nextTypes = types.includes(typeKey)
                ? types.length > 1
                  ? types.filter((t) => t !== typeKey)
                  : types // keep at least one
                : [...types, typeKey];
              return { ...s, allowedTypes: nextTypes };
            }
            return s;
          }),
        };
      }
      return day;
    });
    setWeeklySchedule(updated);
  };

  // Copy schedule from one day to all other active days
  const handleCopyDayToWeekdays = (sourceDayIndex) => {
    const sourceDay = weeklySchedule.find((d) => d.dayIndex === sourceDayIndex);
    if (!sourceDay) return;

    const updated = weeklySchedule.map((d) => {
      // Don't overwrite Friday by default
      if (d.dayIndex === 6) return d;
      return {
        ...d,
        enabled: true,
        slots: sourceDay.slots.map((s, idx) => ({
          ...s,
          id: `slot-${d.dayIndex}-${idx}-${Date.now()}`,
        })),
      };
    });
    setWeeklySchedule(updated);
    alert('برنامه این روز با موفقیت روی سایر روزهای کاری هفته (شنبه تا پنجشنبه) کپی شد.');
  };

  // Save weekly schedule to storage
  const handleSaveWeeklySchedule = () => {
    AppointmentService.saveWeeklySchedule(doctorId, weeklySchedule);
    setScheduleSaveSuccess(true);
    setTimeout(() => setScheduleSaveSuccess(false), 3000);
  };

  // Save visit types to storage
  const handleSaveVisitTypes = () => {
    AppointmentService.saveVisitTypes(doctorId, visitTypes);
    setTypesSaveSuccess(true);
    setTimeout(() => setTypesSaveSuccess(false), 3000);
  };

  // Update visit type config
  const handleUpdateVisitType = (typeId, field, val) => {
    setVisitTypes((prev) =>
      prev.map((vt) => (vt.id === typeId ? { ...vt, [field]: val } : vt))
    );
  };

  // Generate slots from schedule
  const handleGenerateSlots = () => {
    setIsGenerating(true);
    setGenerationMessage('');
    try {
      // Save schedule first
      AppointmentService.saveWeeklySchedule(doctorId, weeklySchedule);
      AppointmentService.saveVisitTypes(doctorId, visitTypes);

      const res = AppointmentService.generateSlotsFromSchedule(doctorId, undefined, 4);
      setGenerationMessage(
        `تعداد ${toPersianDigits(res.count)} ساعت آزاد جدید برای ۴ هفته آینده با موفقیت محاسبه و به تقویم افزوده شد.`
      );
    } catch {
      setGenerationMessage('خطا در محاسبه اسلات‌ها.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Delete blocked period
  const handleRemoveBlocked = (id) => {
    if (confirm('آیا از رفع مسدودی این بازه زمانی اطمینان دارید؟')) {
      AppointmentService.removeBlockedPeriod(id);
      setBlockedPeriods(AppointmentService.getBlockedPeriods(doctorId));
    }
  };

  return (
    <div className="space-y-8 font-rokh text-slate-900">
      {/* 1. Header Overview & Fast Actions */}
      <div className="bg-gradient-to-l from-teal-900 via-teal-800 to-slate-900 rounded-3xl p-6 sm:p-7 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-700/60 border border-teal-500/40 text-teal-200 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>موتور خودکار نوبت‌دهی هوشمند</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black">
              تنظیم برنامه هفتگی و ساعات حضور
            </h3>
            <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
              با مشخص کردن بازه‌های زمانی حضور در مطب و انواع مشاوره، سامانه ساعات خالی را محاسبه کرده و بیماران می‌توانند مستقیماً نوبت رزرو کنند. تغییر برنامه باعث جابه‌جایی نوبت‌های رزرو شده قبلی نخواهد شد.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleGenerateSlots}
              disabled={isGenerating}
              className="h-11 px-5 rounded-2xl bg-white text-teal-900 hover:bg-teal-50 font-black text-xs flex items-center gap-2 transition-all shadow-sm cursor-pointer"
            >
              <Zap className="w-4 h-4 text-teal-700" />
              <span>{isGenerating ? 'در حال محاسبه...' : 'محاسبه و ایجاد نوبت‌های آزاد'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenBlockedModal}
              className="h-11 px-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-2 border border-white/20 transition-all cursor-pointer"
            >
              <CalendarOff className="w-4 h-4 text-amber-300" />
              <span>ثبت مرخصی و تعطیلات</span>
            </button>
          </div>
        </div>

        {generationMessage && (
          <div className="mt-4 p-3.5 rounded-2xl bg-white/10 border border-white/20 text-xs text-white font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{generationMessage}</span>
          </div>
        )}
      </div>

      {/* 2. SECTION A: Visit Types Settings (تنظیمات انواع روش مشاوره) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
          <div>
            <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-700" />
              <span>تنظیمات تعرفه و مدت زمان روش‌های مشاوره</span>
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              مدت زمان هر مشاوره، مبنای تقسیم‌بندی بازه‌های زمانی و ایجاد نوبت‌های آزاد خواهد بود.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveVisitTypes}
            className="h-9 px-4 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
          >
            {typesSaveSuccess ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
            <span>{typesSaveSuccess ? 'ذخیره شد' : 'ذخیره تنظیمات مشاوره'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visitTypes.map((vt) => (
            <div
              key={vt.id}
              className={`p-4 rounded-2xl border transition-all space-y-3 ${
                vt.enabled
                  ? 'bg-slate-50/70 border-slate-200'
                  : 'bg-slate-50/30 border-slate-200/50 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{vt.title}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vt.enabled}
                    onChange={(e) => handleUpdateVisitType(vt.id, 'enabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-700"></div>
                </label>
              </div>

              <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                {vt.description}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">
                    مدت زمان هر نوبت:
                  </label>
                  <select
                    value={vt.durationMinutes}
                    onChange={(e) => handleUpdateVisitType(vt.id, 'durationMinutes', Number(e.target.value))}
                    disabled={!vt.enabled}
                    className="w-full h-8 px-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:border-teal-700"
                  >
                    <option value={15}>۱۵ دقیقه</option>
                    <option value={20}>۲۰ دقیقه</option>
                    <option value={30}>۳۰ دقیقه</option>
                    <option value={45}>۴۵ دقیقه</option>
                    <option value={60}>۶۰ دقیقه</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">
                    هزینه مشاوره (تومان):
                  </label>
                  <input
                    type="number"
                    step={10000}
                    value={vt.price}
                    onChange={(e) => handleUpdateVisitType(vt.id, 'price', Number(e.target.value))}
                    disabled={!vt.enabled}
                    className="w-full h-8 px-2 bg-white border border-slate-200 rounded-lg text-xs font-mono text-center text-slate-800 focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. SECTION B: Weekly Day-by-Day Schedule Builder (تعریف برنامه کاری هفتگی) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
          <div>
            <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-700" />
              <span>تعریف ساعات کاری هفتگی (شنبه تا جمعه)</span>
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              امکان تعریف چند بازه زمانی در هر روز، استراحت میان بازه‌ها و انتخاب روش‌های مشاوره مجاز
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleSaveWeeklySchedule}
              className="h-10 px-5 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              {scheduleSaveSuccess ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
              <span>{scheduleSaveSuccess ? 'برنامه ذخیره شد' : 'ذخیره برنامه هفتگی'}</span>
            </button>
          </div>
        </div>

        {/* 7 Days List */}
        <div className="space-y-4">
          {weeklySchedule.map((day) => (
            <div
              key={day.dayIndex}
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                day.enabled
                  ? 'bg-white border-slate-200 shadow-2xs'
                  : 'bg-slate-50/50 border-slate-200/60 opacity-70'
              }`}
            >
              {/* Day Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs ${
                      day.enabled
                        ? 'bg-teal-800 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {day.dayName.slice(0, 1)}
                  </div>
                  <div>
                    <span className="text-sm font-black text-slate-900">{day.dayName}</span>
                    <span className="text-xs text-slate-400 mr-2">
                      {day.enabled
                        ? `(${toPersianDigits(day.slots.length)} بازه کاری)`
                        : '(تعطیل)'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {day.enabled && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleCopyDayToWeekdays(day.dayIndex)}
                        className="h-8 px-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                        title="کپی این ساعات در روزهای دیگر هفته"
                      >
                        <Copy className="w-3 h-3 text-slate-400" />
                        <span className="hidden sm:inline">کپی در روزهای دیگر</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAddSlotToDay(day.dayIndex)}
                        className="h-8 px-2.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>افزودن بازه جدید</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => handleToggleDay(day.dayIndex)}
                    className={`h-8 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      day.enabled
                        ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                        : 'bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200'
                    }`}
                  >
                    {day.enabled ? 'تعطیل کردن' : 'فعال کردن روز'}
                  </button>
                </div>
              </div>

              {/* Day Time Slots */}
              {day.enabled ? (
                <div className="pt-3 space-y-3">
                  {day.slots.length === 0 ? (
                    <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 text-center">
                      بازه‌ای تعریف نشده است. با دکمه «افزودن بازه جدید» ساعات حضور را ثبت نمایید.
                    </div>
                  ) : (
                    day.slots.map((slot, sIdx) => (
                      <div
                        key={slot.id || sIdx}
                        className="p-3 rounded-xl bg-slate-50/80 border border-slate-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 text-xs"
                      >
                        {/* Times & Break */}
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-bold text-slate-700 min-w-14">
                            بازه {toPersianDigits(sIdx + 1)}:
                          </span>

                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-400">از ساعت</span>
                            <input
                              type="time"
                              value={slot.startTime}
                              onChange={(e) =>
                                handleUpdateSlot(day.dayIndex, slot.id, 'startTime', e.target.value)
                              }
                              className="h-8 px-2 bg-white border border-slate-200 rounded-lg text-xs font-mono text-center text-slate-800 focus:outline-none focus:border-teal-700"
                            />
                            <span className="text-slate-400">تا</span>
                            <input
                              type="time"
                              value={slot.endTime}
                              onChange={(e) =>
                                handleUpdateSlot(day.dayIndex, slot.id, 'endTime', e.target.value)
                              }
                              className="h-8 px-2 bg-white border border-slate-200 rounded-lg text-xs font-mono text-center text-slate-800 focus:outline-none focus:border-teal-700"
                            />
                          </div>

                          <div className="flex items-center gap-1.5 mr-2">
                            <span className="text-slate-400">استراحت بین نوبت‌ها:</span>
                            <select
                              value={slot.breakMinutes || 0}
                              onChange={(e) =>
                                handleUpdateSlot(day.dayIndex, slot.id, 'breakMinutes', Number(e.target.value))
                              }
                              className="h-8 px-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-teal-700"
                            >
                              <option value={0}>بدون استراحت</option>
                              <option value={5}>۵ دقیقه</option>
                              <option value={10}>۱۰ دقیقه</option>
                              <option value={15}>۱۵ دقیقه</option>
                              <option value={30}>۳۰ دقیقه</option>
                            </select>
                          </div>
                        </div>

                        {/* Allowed Types in this slot */}
                        <div className="flex items-center gap-2 self-stretch lg:self-auto justify-between lg:justify-end border-t lg:border-t-0 pt-2 lg:pt-0 border-slate-200/50">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {[
                              { id: 'video', label: 'تصویری' },
                              { id: 'phone', label: 'تلفنی' },
                              { id: 'in_person', label: 'حضوری' },
                              { id: 'vip', label: 'VIP' },
                            ].map((opt) => {
                              const isChecked = (slot.allowedTypes || []).includes(opt.id);
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => handleToggleSlotType(day.dayIndex, slot.id, opt.id)}
                                  className={`h-7 px-2 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                                    isChecked
                                      ? 'bg-teal-50 border-teal-600 text-teal-800'
                                      : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>

                          {day.slots.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSlotFromDay(day.dayIndex, slot.id)}
                              className="w-7 h-7 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                              title="حذف این بازه"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="pt-2 text-xs text-slate-400 font-medium">
                  این روز در برنامه کاری به عنوان روز تعطیل ثبت شده است و نوبت آزادی در آن ایجاد نخواهد شد.
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 4. SECTION C: Blocked Periods & Leave Management List (مدیریت تعطیلات و مرخصی‌ها) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
          <div>
            <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
              <CalendarOff className="w-4 h-4 text-amber-700" />
              <span>لیست روزهای تعطیل، مرخصی و ساعات مسدود</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              زمان‌هایی که خارج از برنامه هفتگی جهت عدم پذیرش بیمار مسدود شده‌اند
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenBlockedModal}
            className="h-9 px-3.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>ثبت مرخصی یا مسدودی جدید</span>
          </button>
        </div>

        {blockedPeriods.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            در حال حاضر هیچ مرخصی یا زمان مسدود شده‌ای ثبت نشده است.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {blockedPeriods.map((period) => (
              <div
                key={period.id}
                className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/80 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="font-bold text-amber-950 flex items-center gap-2">
                    <Ban className="w-3.5 h-3.5 text-amber-700" />
                    <span>{period.title}</span>
                  </div>
                  <div className="text-[11px] text-amber-900">
                    بازه: {period.startDate} {period.startDate !== period.endDate ? `تا ${period.endDate}` : ''}
                    {!period.isAllDay && period.startTime && ` (ساعت ${toPersianDigits(period.startTime)} تا ${toPersianDigits(period.endTime)})`}
                  </div>
                  <div className="text-[10px] text-amber-700">علت: {period.reason}</div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveBlocked(period.id)}
                  className="p-1.5 text-amber-800 hover:text-rose-600 transition-colors cursor-pointer"
                  title="رفع مسدودی"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
