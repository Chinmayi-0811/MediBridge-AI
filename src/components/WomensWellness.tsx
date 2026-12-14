import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  Lock,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useMediBridge } from '../context/MediBridgeContext';
import { WOMENS_WELLNESS_TOPICS } from '../data/educationContent';
import { ApiClientError, callWomensWellnessQA } from '../services/apiClient';
import { CycleEntry, WomensWellnessResult } from '../types/medibridge';

const SYMPTOM_OPTIONS = [
  'Cramps',
  'Fatigue',
  'Bloating',
  'Headache',
  'Mood shift',
  'Breast tenderness',
  'Backache',
];

function formatMonthKey(date: Date): { year: number; month: number; label: string } {
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    label: date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
  };
}

export function WomensWellness() {
  const {
    isOnline,
    aiConfigured,
    quotaExhausted,
    markQuotaExhausted,
    cycleEntries,
    saveCycleEntry,
    deleteCycleEntry,
    clearCycleData,
  } = useMediBridge();

  const [selectedTopicId, setSelectedTopicId] = useState(WOMENS_WELLNESS_TOPICS[0].id);
  const [question, setQuestion] = useState('');
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState<string | null>(null);
  const [qaResult, setQaResult] = useState<WomensWellnessResult | null>(null);

  // Calendar state
  const [calendarCursor, setCalendarCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  });
  const [isPeriodDay, setIsPeriodDay] = useState(true);
  const [flowLevel, setFlowLevel] = useState<'Light' | 'Moderate' | 'Heavy' | 'Spotting'>('Moderate');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  const activeTopic =
    WOMENS_WELLNESS_TOPICS.find((t) => t.id === selectedTopicId) ?? WOMENS_WELLNESS_TOPICS[0];

  const aiDisabled = qaLoading || quotaExhausted || !isOnline || !aiConfigured;

  const entryMap = useMemo(() => {
    const map = new Map<string, CycleEntry>();
    for (const entry of cycleEntries) {
      map.set(entry.date, entry);
    }
    return map;
  }, [cycleEntries]);

  const monthInfo = formatMonthKey(calendarCursor);
  const calendarDays = useMemo(() => {
    const firstWeekday = new Date(monthInfo.year, monthInfo.month, 1).getDay();
    const daysInMonth = new Date(monthInfo.year, monthInfo.month + 1, 0).getDate();
    const cells: Array<{ iso: string | null; dayNumber: number | null }> = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push({ iso: null, dayNumber: null });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${monthInfo.year}-${String(monthInfo.month + 1).padStart(2, '0')}-${String(
        d
      ).padStart(2, '0')}`;
      cells.push({ iso, dayNumber: d });
    }
    return cells;
  }, [monthInfo.year, monthInfo.month]);

  const selectDateForEdit = (iso: string) => {
    setSelectedDate(iso);
    const existing = entryMap.get(iso);
    if (existing) {
      setIsPeriodDay(existing.isPeriodDay);
      setFlowLevel(existing.flowLevel ?? 'Moderate');
      setSelectedSymptoms(existing.symptoms);
      setNotes(existing.notes);
    } else {
      setIsPeriodDay(false);
      setFlowLevel('Moderate');
      setSelectedSymptoms([]);
      setNotes('');
    }
  };

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    saveCycleEntry({
      id: entryMap.get(selectedDate)?.id ?? `${Date.now()}`,
      date: selectedDate,
      isPeriodDay,
      flowLevel: isPeriodDay ? flowLevel : undefined,
      symptoms: selectedSymptoms,
      notes: notes.trim(),
    });
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (trimmed.length < 3 || aiDisabled) return;

    setQaError(null);
    setQaLoading(true);
    try {
      const res = await callWomensWellnessQA(activeTopic.title, trimmed);
      setQaResult(res);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'QUOTA_EXHAUSTED') {
        markQuotaExhausted();
      }
      setQaError(
        err instanceof Error ? err.message : "Could not load women's wellness explanation."
      );
    } finally {
      setQaLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[#0F2426] dark:text-white">
          Women&apos;s Wellness &amp; Private Cycle Tracker
        </h1>
        <p className="text-sm text-[#425E61] dark:text-[#A9C2C4] max-w-3xl">
          Evidence-informed education on menstrual health, PCOS awareness, hygiene, menopause, and hormonal literacy—paired with a private browser-local cycle calendar. Symptom tracking supports doctor conversations and never replaces diagnosis.
        </p>
      </div>

      {/* Topic Selector + Educational Deep Dive */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-4 space-y-2">
          <h2 className="px-2 py-1 text-xs font-semibold text-[#4D6B6E] dark:text-[#90AEB0]">
            Educational Topics
          </h2>
          {WOMENS_WELLNESS_TOPICS.map((topic) => {
            const active = topic.id === selectedTopicId;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedTopicId(topic.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#E6F6F3] text-[#0B6E66] dark:bg-[#153133] dark:text-[#5EEAD4]'
                    : 'text-[#365356] hover:bg-[#F6FAF9] dark:text-[#A9C2C4] dark:hover:bg-[#162628]'
                }`}
              >
                {topic.title}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 space-y-6">
          <article className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4]">
              <Heart className="w-4 h-4" />
              <span>Educational Topic Guide</span>
            </div>
            <h2 className="font-display text-xl font-bold text-[#0F2426] dark:text-white">
              {activeTopic.title}
            </h2>
            <p className="text-sm text-[#284245] dark:text-[#C8DFDF] leading-relaxed">
              {activeTopic.summary}
            </p>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[#0F2426] dark:text-white">Key Facts</h3>
              <ul className="space-y-1.5 text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-5">
                {activeTopic.keyFacts.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#E5F0EE] dark:border-[#1E3235] space-y-1.5">
                <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                  Common Myth
                </div>
                <p className="text-sm text-[#284245] dark:text-[#C8DFDF]">
                  “{activeTopic.mythVsReality.myth}”
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#E5F0EE] dark:border-[#1E3235] space-y-1.5">
                <div className="text-xs font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
                  Evidence Perspective
                </div>
                <p className="text-sm text-[#284245] dark:text-[#C8DFDF]">
                  {activeTopic.mythVsReality.evidence}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                <ShieldAlert className="w-4 h-4" />
                <span>When to Seek Medical Care</span>
              </h3>
              <ul className="space-y-1 text-xs sm:text-sm text-amber-950 dark:text-amber-100 list-disc pl-5">
                {activeTopic.whenToSeekCare.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </article>

          {/* AI Educational Q&A for Women's Wellness */}
          <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
              Ask an Educational Question about {activeTopic.title}
            </h3>
            <form onSubmit={handleAskQuestion} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={quotaExhausted || !isOnline || !aiConfigured}
                placeholder={`e.g., What questions should I ask my doctor about ${activeTopic.title.toLowerCase()}?`}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
              />
              <button
                type="submit"
                disabled={aiDisabled || question.trim().length < 3}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] disabled:opacity-50 whitespace-nowrap"
              >
                {qaLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Ask AI</span>
                  </>
                )}
              </button>
            </form>

            {qaError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200">
                {qaError}
              </div>
            )}

            {qaResult && (
              <div className="p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#DCEAE7] dark:border-[#1E3235] space-y-3 text-sm">
                <p className="text-[#173032] dark:text-[#DCEBEC] leading-relaxed">
                  {qaResult.explanation}
                </p>
                {qaResult.keyTakeaways.length > 0 && (
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                      Key Takeaways
                    </h4>
                    <ul className="list-disc pl-5 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] space-y-1">
                      {qaResult.keyTakeaways.map((k, i) => (
                        <li key={i}>{k}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {qaResult.doctorQuestions.length > 0 && (
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                      Questions for a Clinician
                    </h4>
                    <ul className="list-disc pl-5 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] space-y-1">
                      {qaResult.doctorQuestions.map((dq, i) => (
                        <li key={i}>{dq}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">{qaResult.disclaimer}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Private Local Cycle Calendar & Wellness Notes */}
      <section className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5F0EE] dark:border-[#1E3235]">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#0F2426] dark:text-white">
              Private Cycle Calendar &amp; Symptom Notes
            </h2>
            <p className="inline-flex items-center gap-1.5 text-xs text-[#0B6E66] dark:text-[#5EEAD4]">
              <Lock className="w-3.5 h-3.5" />
              <span>
                Private local tracking: entries stay exclusively in your browser storage and are never sent to external servers or analytics.
              </span>
            </p>
          </div>
          {cycleEntries.length > 0 && (
            <button
              type="button"
              onClick={clearCycleData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DCEAE7] dark:border-[#1E3235] text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Cycle Data</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Monthly Grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
                {monthInfo.label}
              </h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setCalendarCursor(new Date(monthInfo.year, monthInfo.month - 1, 1))
                  }
                  className="p-2 rounded-lg border border-[#DCEAE7] dark:border-[#1E3235] hover:bg-[#F1F8F6] dark:hover:bg-[#162628]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setCalendarCursor(new Date(monthInfo.year, monthInfo.month + 1, 1))
                  }
                  className="p-2 rounded-lg border border-[#DCEAE7] dark:border-[#1E3235] hover:bg-[#F1F8F6] dark:hover:bg-[#162628]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1 font-medium">
                  {d}
                </div>
              ))}
              {calendarDays.map((cell, idx) => {
                if (!cell.iso || cell.dayNumber === null) {
                  return <div key={`empty-${idx}`} className="h-11" />;
                }
                const logged = entryMap.get(cell.iso);
                const isSelected = cell.iso === selectedDate;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => selectDateForEdit(cell.iso!)}
                    className={`h-11 rounded-xl border text-xs font-mono tabular-nums flex flex-col items-center justify-center transition-colors ${
                      isSelected
                        ? 'border-[#0D9488] ring-2 ring-[#0D9488]/30 font-semibold'
                        : 'border-[#E5F0EE] dark:border-[#1E3235]'
                    } ${
                      logged?.isPeriodDay
                        ? 'bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                        : logged
                        ? 'bg-[#EAF7F4] text-[#0B6E66] dark:bg-[#153133] dark:text-[#5EEAD4]'
                        : 'bg-[#F8FCFB] text-[#173032] hover:bg-[#EFF8F6] dark:bg-[#0E1A1C] dark:text-[#DCEBEC]'
                    }`}
                  >
                    <span>{cell.dayNumber}</span>
                    {logged && (
                      <span className="text-[9px] leading-none font-sans">
                        {logged.isPeriodDay ? 'Period' : 'Note'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Entry Editor */}
          <form
            onSubmit={handleSaveEntry}
            className="lg:col-span-5 p-5 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#E5F0EE] dark:border-[#1E3235] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#0F2426] dark:text-white">
                Log for <span className="font-mono tabular-nums">{selectedDate}</span>
              </h3>
              {entryMap.get(selectedDate) && (
                <button
                  type="button"
                  onClick={() => {
                    const existing = entryMap.get(selectedDate);
                    if (existing) deleteCycleEntry(existing.id);
                    setNotes('');
                    setSelectedSymptoms([]);
                    setIsPeriodDay(false);
                  }}
                  className="text-xs text-red-600 dark:text-red-400 hover:underline"
                >
                  Remove entry
                </button>
              )}
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-[#173032] dark:text-[#DCEBEC] cursor-pointer">
              <input
                type="checkbox"
                checked={isPeriodDay}
                onChange={(e) => setIsPeriodDay(e.target.checked)}
                className="w-4 h-4 accent-[#0D9488]"
              />
              <span>Mark as period / menstrual bleeding day</span>
            </label>

            {isPeriodDay && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#4D6B6E] dark:text-[#90AEB0]">
                  Flow observation
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['Spotting', 'Light', 'Moderate', 'Heavy'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setFlowLevel(lvl)}
                      className={`py-1.5 rounded-lg text-xs font-medium border ${
                        flowLevel === lvl
                          ? 'bg-[#0D9488] text-white border-[#0D9488]'
                          : 'bg-white dark:bg-[#122022] border-[#DCEAE7] dark:border-[#1E3235]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#4D6B6E] dark:text-[#90AEB0]">
                Personal symptom &amp; wellness tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SYMPTOM_OPTIONS.map((sym) => {
                  const active = selectedSymptoms.includes(sym);
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => toggleSymptom(sym)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-[#E6F6F3] border-[#0D9488] text-[#0B6E66] dark:bg-[#153133] dark:text-[#5EEAD4]'
                          : 'bg-white dark:bg-[#122022] border-[#DCEAE7] dark:border-[#1E3235]'
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cycle-notes"
                className="block text-xs font-medium text-[#4D6B6E] dark:text-[#90AEB0]"
              >
                Cycle &amp; wellness notes
              </label>
              <textarea
                id="cycle-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Energy level, sleep notes, or questions to ask your doctor..."
                className="w-full px-3 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-white dark:bg-[#122022]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] transition-colors"
            >
              Save Private Entry
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
