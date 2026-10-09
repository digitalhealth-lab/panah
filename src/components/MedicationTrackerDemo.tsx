import React, { useState } from 'react';
import { Pill, CheckCircle2, Clock, Volume2, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { MOCK_MEDICATIONS, Medication } from '../data/mockData';
import { playGentleReminderSound, playSuccessChime } from '../utils/audio';
import { toPersianDigits } from '../utils/formatters';

export const MedicationTrackerDemo: React.FC = () => {
  const [medications, setMedications] = useState<Medication[]>(MOCK_MEDICATIONS);
  const [lastActionMessage, setLastActionMessage] = useState<string | null>(null);

  const toggleMedication = (id: string) => {
    setMedications((prev) =>
      prev.map((med) => {
        if (med.id === id) {
          const newStatus = !med.taken;
          if (newStatus) {
            playSuccessChime();
            setLastActionMessage(`مصرف «${med.farsiName}» با موفقیت ثبت شد.`);
          } else {
            setLastActionMessage(null);
          }
          return {
            ...med,
            taken: newStatus,
            takenAt: newStatus ? 'هم اکنون' : undefined,
          };
        }
        return med;
      })
    );
  };

  const handleTestChime = () => {
    playGentleReminderSound();
    setLastActionMessage('صدای زنگ ملایم یادآور پخش شد (بدون ایجاد استرس برای سالمند).');
  };

  const handleReset = () => {
    setMedications(MOCK_MEDICATIONS);
    setLastActionMessage(null);
  };

  const takenCount = medications.filter((m) => m.taken).length;
  const adherencePercent = Math.round((takenCount / medications.length) * 100);

  return (
    <section id="med-demo" className="py-16 md:py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-800">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                <span>شبیه‌ساز تعاملی پایش دارو</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                جعبه داروی هوشمند من (نوبت امروز)
              </h3>
              <p className="text-slate-600 text-sm sm:text-base">
                روی هر دارو کلیک کنید تا مصرف آن ثبت شود. سالمند با یک لمس ساده احساس آرامش می‌کند.
              </p>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="text-right">
                <div className="text-xs text-slate-500 font-medium">میزان پایبندی امروز</div>
                <div className="text-2xl sm:text-3xl font-black text-teal-800">
                  {toPersianDigits(adherencePercent)}٪
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                {toPersianDigits(takenCount)}/{toPersianDigits(medications.length)}
              </div>
            </div>
          </div>

          {/* Interactive controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-teal-50/70 p-4 rounded-2xl border border-teal-200">
            <div className="flex items-center gap-2 text-sm text-teal-900 font-semibold">
              <Volume2 className="w-5 h-5 text-teal-700 shrink-0" />
              <span>قابلیت اعلام صوتی فارسی: نام دارو هنگام فرارسیدن زمان مصرف خوانده می‌شود.</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTestChime}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-teal-100 text-teal-900 border border-teal-300 text-xs sm:text-sm font-bold shadow-2xs transition-colors"
              >
                <Volume2 className="w-4 h-4 text-teal-700" />
                <span>پخش صدای زنگ یادآور</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-600 hover:text-slate-900 text-xs font-semibold transition-colors"
                title="بازنشانی وضعیت"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>بازنشانی</span>
              </button>
            </div>
          </div>

          {/* Toast / Message */}
          {lastActionMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-sm flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>{lastActionMessage}</span>
            </div>
          )}

          {/* Medication Cards List */}
          <div className="space-y-4">
            {medications.map((med) => {
              return (
                <div
                  key={med.id}
                  className={`p-5 sm:p-6 rounded-2xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    med.taken
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                        med.taken
                          ? 'bg-emerald-600 text-white'
                          : med.colorTag === 'amber'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-teal-100 text-teal-800'
                      }`}
                    >
                      <Pill className="w-7 h-7" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-lg sm:text-xl font-black text-slate-900">
                          {med.farsiName}
                        </h4>
                        <span className="text-xs px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                          {med.category}
                        </span>
                      </div>

                      <div className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span>{med.timing}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs text-slate-500 font-normal">دوز: {med.dose}</span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 font-medium">
                        دستور مصرف: {med.instructions}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <button
                      type="button"
                      onClick={() => toggleMedication(med.id)}
                      className={`h-13 px-6 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all w-full sm:w-auto shadow-xs ${
                        med.taken
                          ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                          : 'bg-teal-700 text-white hover:bg-teal-800'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>{med.taken ? 'مصرف شده ✓' : 'ثبت خوردن قرص'}</span>
                    </button>

                    {med.taken && med.takenAt && (
                      <span className="text-xs text-emerald-800 font-bold">
                        ثبت شده در: {med.takenAt}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
