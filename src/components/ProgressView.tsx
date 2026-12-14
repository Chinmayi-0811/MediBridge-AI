import { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  FileText,
  MessageSquare,
  ShieldCheck,
  Trash2,
  Utensils,
} from 'lucide-react';
import { getTodayIsoDate, useMediBridge } from '../context/MediBridgeContext';
import { CORE_HABITS, FLASHCARDS, LEARNING_ARTICLES } from '../data/educationContent';

export function ProgressView() {
  const {
    habitsByDate,
    exploredFlashcards,
    readArticles,
    quizAttempts,
    claimHistory,
    nutritionRequestsCount,
    assistantSessionsCount,
    reportReviewsCount,
    activities,
    clearAllHistory,
    navigate,
  } = useMediBridge();

  const [confirmClear, setConfirmClear] = useState(false);

  const today = getTodayIsoDate();
  const todayHabitsCount = (habitsByDate[today] ?? []).length;

  const last7DaysData = useMemo(() => {
    const days: Array<{ iso: string; label: string; count: number }> = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      days.push({
        iso,
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        count: (habitsByDate[iso] ?? []).length,
      });
    }
    return days;
  }, [habitsByDate]);

  const weeklyHabitCheckIns = last7DaysData.reduce((acc, d) => acc + d.count, 0);
  const weeklyPossible = CORE_HABITS.length * 7;
  const consistencyPercent = Math.round((weeklyHabitCheckIns / weeklyPossible) * 100);

  const averageQuizPercent = useMemo(() => {
    if (quizAttempts.length === 0) return null;
    const sum = quizAttempts.reduce((acc, q) => acc + (q.score / q.total) * 100, 0);
    return Math.round(sum / quizAttempts.length);
  }, [quizAttempts]);

  const feedbackMessage = useMemo(() => {
    if (activities.length === 0) {
      return 'You have a clean slate. Check off a daily wellness habit, evaluate a health claim, or explore a learning flashcard to see real progress trends here.';
    }
    if (weeklyHabitCheckIns >= 15) {
      return 'Strong habit consistency this week. Steady small routines—especially sleep timing, hydration, and balanced meals—compound quietly over time.';
    }
    if (quizAttempts.length > 0 || exploredFlashcards.length > 0) {
      return 'Great momentum in the Learning Center. Consider pairing what you read with one daily wellness habit check-in.';
    }
    return 'You have started logging your health education journey. Keep exploring topics at your own pace.';
  }, [activities.length, weeklyHabitCheckIns, quizAttempts.length, exploredFlashcards.length]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0F2426] dark:text-white">
            My Progress
          </h1>
          <p className="text-sm text-[#425E61] dark:text-[#A9C2C4]">
            Real metrics derived solely from your recorded habits, learning modules, and AI educational sessions.
          </p>
        </div>

        {!confirmClear ? (
          <button
            type="button"
            disabled={activities.length === 0 && Object.keys(habitsByDate).length === 0 && claimHistory.length === 0}
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#DCEAE7] dark:border-[#1E3235] text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Saved History</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-3 py-2 rounded-xl">
            <span className="text-xs text-red-900 dark:text-red-200 font-medium">
              Erase all saved local progress?
            </span>
            <button
              type="button"
              onClick={() => {
                clearAllHistory();
                setConfirmClear(false);
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-[#122022] border border-[#DCEAE7]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Summary Metric Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
            <span>Today&apos;s Habits</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#0F2426] dark:text-white">
            {todayHabitsCount}/{CORE_HABITS.length}
          </div>
        </div>

        <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
            <span>Flashcards</span>
            <BookOpen className="w-3.5 h-3.5 text-[#0D9488]" />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#0F2426] dark:text-white">
            {exploredFlashcards.length}/{FLASHCARDS.length}
          </div>
        </div>

        <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
            <span>Articles Read</span>
            <BookOpen className="w-3.5 h-3.5 text-[#0D9488]" />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#0F2426] dark:text-white">
            {readArticles.length}/{LEARNING_ARTICLES.length}
          </div>
        </div>

        <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
            <span>Claim Reviews</span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#0F2426] dark:text-white">
            {claimHistory.length}
          </div>
        </div>

        <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
            <span>Nutrition Guides</span>
            <Utensils className="w-3.5 h-3.5 text-[#0D9488]" />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#0F2426] dark:text-white">
            {nutritionRequestsCount}
          </div>
        </div>

        <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
            <span>AI &amp; Reports</span>
            <MessageSquare className="w-3.5 h-3.5 text-[#0D9488]" />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#0F2426] dark:text-white">
            {assistantSessionsCount + reportReviewsCount}
          </div>
        </div>
      </div>

      {/* Weekly Chart + Quiz Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
                7-Day Habit Consistency
              </h2>
              <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                Completed check-ins per day (out of {CORE_HABITS.length})
              </p>
            </div>
            <div className="font-mono tabular-nums text-sm font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
              {consistencyPercent}% ({weeklyHabitCheckIns}/{weeklyPossible})
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-40 pt-4">
            {last7DaysData.map((day) => {
              const heightPct = Math.round((day.count / CORE_HABITS.length) * 100);
              return (
                <div key={day.iso} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono tabular-nums text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                    {day.count}
                  </span>
                  <div className="w-full max-w-[38px] h-24 rounded-lg bg-[#EFF6F4] dark:bg-[#162628] flex items-end overflow-hidden">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full bg-[#0D9488] dark:bg-[#2DD4BF] rounded-t-md transition-all"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#365356] dark:text-[#A9C2C4]">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="text-sm text-[#425E61] dark:text-[#A9C2C4] pt-2 border-t border-[#E5F0EE] dark:border-[#1E3235]">
            {feedbackMessage}
          </p>
        </div>

        {/* Quiz Score History */}
        <div className="lg:col-span-5 bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
              Quiz Performance
            </h2>
            {averageQuizPercent !== null && (
              <span className="font-mono tabular-nums text-xs font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
                Avg: {averageQuizPercent}%
              </span>
            )}
          </div>

          {quizAttempts.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-[#425E61] dark:text-[#A9C2C4]">
                No quizzes completed yet.
              </p>
              <button
                type="button"
                onClick={() => navigate('learning')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73]"
              >
                Go to Learning Center
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5F0EE] dark:divide-[#1E3235] max-h-56 overflow-y-auto">
              {quizAttempts.map((q) => (
                <li key={q.id} className="py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[#0F2426] dark:text-white truncate">
                      {q.categoryTitle}
                    </p>
                    <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                      {new Date(q.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums font-semibold text-[#0B6E66] dark:text-[#5EEAD4] shrink-0">
                    {q.score}/{q.total}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Activity Timeline */}
      <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold text-[#0F2426] dark:text-white">
            <Activity className="w-4 h-4 text-[#0D9488] dark:text-[#5EEAD4]" />
            <span>Activity Timeline</span>
          </h2>
          <span className="font-mono tabular-nums text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
            {activities.length} recorded
          </span>
        </div>

        {activities.length === 0 ? (
          <p className="text-sm text-[#4D6B6E] dark:text-[#90AEB0] py-4">
            Your real activity log will populate as you interact with MediBridge AI modules.
          </p>
        ) : (
          <ul className="divide-y divide-[#E5F0EE] dark:divide-[#1E3235]">
            {activities.map((item) => (
              <li key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-[#EAF7F4] dark:bg-[#153133] text-[#0D9488] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                    {item.type === 'report' ? (
                      <FileText className="w-3.5 h-3.5" />
                    ) : (
                      <Activity className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F2426] dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0] truncate">
                      {item.detail}
                    </p>
                  </div>
                </div>
                <span className="font-mono tabular-nums text-xs text-[#5E7B7E] dark:text-[#86A4A6]">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
