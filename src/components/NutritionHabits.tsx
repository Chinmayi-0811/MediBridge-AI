import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Droplets,
  Info,
  Loader2,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { getTodayIsoDate, useMediBridge } from '../context/MediBridgeContext';
import { CORE_HABITS } from '../data/educationContent';
import { ApiClientError, callNutritionGuidance } from '../services/apiClient';
import { NutritionGuidanceResult, NutritionPreferencesInput } from '../types/medibridge';

const INITIAL_PREFS: NutritionPreferencesInput = {
  dietType: 'Vegetarian',
  cuisinePreference: 'Indian home-style',
  budgetLevel: 'Budget-friendly',
  foodsEnjoyed: '',
  foodsAvoided: '',
  wellnessGoal: 'Steady daily energy & balanced meals',
  mealType: 'Full day (Breakfast, Lunch, Dinner & Snacks)',
  cookingTime: '15–30 minutes',
  dietaryRestrictions: '',
  detailLevel: 'simple',
  notes: '',
};

function getLast7Days(): Array<{ iso: string; label: string }> {
  const days: Array<{ iso: string; label: string }> = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    days.push({
      iso: `${y}-${m}-${day}`,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
    });
  }
  return days;
}

export function NutritionHabits() {
  const {
    isOnline,
    aiConfigured,
    quotaExhausted,
    markQuotaExhausted,
    habitsByDate,
    toggleHabitToday,
    incrementNutritionRequests,
  } = useMediBridge();

  const [tab, setTab] = useState<'nutrition' | 'habits'>('nutrition');
  const [prefs, setPrefs] = useState<NutritionPreferencesInput>(INITIAL_PREFS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guidance, setGuidance] = useState<NutritionGuidanceResult | null>(null);

  const today = getTodayIsoDate();
  const completedToday = habitsByDate[today] ?? [];
  const last7Days = useMemo(() => getLast7Days(), []);
  const aiDisabled = loading || quotaExhausted || !isOnline || !aiConfigured;

  const updatePref = <K extends keyof NutritionPreferencesInput>(
    key: K,
    value: NutritionPreferencesInput[K]
  ) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  const applyIndianBudgetExample = () => {
    setPrefs({
      dietType: 'Vegetarian',
      cuisinePreference: 'Indian home-style',
      budgetLevel: 'Limited / budget-friendly',
      foodsEnjoyed: 'Dal, roti, rice, seasonal vegetables, curd, poha, sprouts',
      foodsAvoided: '',
      wellnessGoal: 'Simple balanced everyday meals',
      mealType: 'Full day (Breakfast, Lunch, Dinner & Snacks)',
      cookingTime: '15–30 minutes',
      dietaryRestrictions: '',
      detailLevel: 'simple',
      notes:
        'I am vegetarian, have a limited budget, and want simple balanced meals using common Indian ingredients.',
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (aiDisabled) return;

    setError(null);
    setLoading(true);
    try {
      const result = await callNutritionGuidance(prefs);
      setGuidance(result);
      incrementNutritionRequests(`${prefs.dietType} · ${prefs.cuisinePreference}`);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'QUOTA_EXHAUSTED') {
        markQuotaExhausted();
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Could not generate nutrition guidance right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0F2426] dark:text-white">
            Smart Nutrition &amp; Healthy Habits
          </h1>
          <p className="text-sm text-[#425E61] dark:text-[#A9C2C4]">
            Practical, balanced meal suggestions tailored to your ingredients and budget, paired with a daily wellness habit tracker.
          </p>
        </div>

        {/* Segmented Tab Switch */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#E8F3F1] dark:bg-[#132426] border border-[#D4E6E2] dark:border-[#1E3235]">
          <button
            type="button"
            onClick={() => setTab('nutrition')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'nutrition'
                ? 'bg-white text-[#0B6E66] shadow-sm dark:bg-[#1C3538] dark:text-[#5EEAD4]'
                : 'text-[#425E61] hover:text-[#0F2426] dark:text-[#90AEB0] dark:hover:text-white'
            }`}
          >
            AI Meal &amp; Nutrition Guide
          </button>
          <button
            type="button"
            onClick={() => setTab('habits')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'habits'
                ? 'bg-white text-[#0B6E66] shadow-sm dark:bg-[#1C3538] dark:text-[#5EEAD4]'
                : 'text-[#425E61] hover:text-[#0F2426] dark:text-[#90AEB0] dark:hover:text-white'
            }`}
          >
            Daily Habits ({completedToday.length}/{CORE_HABITS.length})
          </button>
        </div>
      </div>

      {tab === 'nutrition' ? (
        <div className="space-y-6">
          <form
            onSubmit={handleGenerate}
            className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
                Your Preferences (All Optional)
              </h2>
              <button
                type="button"
                onClick={applyIndianBudgetExample}
                className="text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4] hover:underline"
              >
                Load example: Vegetarian, budget-friendly Indian meals
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#365356] dark:text-[#A9C2C4]">
                  Diet Preference
                </label>
                <select
                  value={prefs.dietType}
                  onChange={(e) => updatePref('dietType', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                >
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-vegetarian">Non-vegetarian</option>
                  <option value="Eggetarian">Eggetarian</option>
                  <option value="Vegan / Plant-based">Vegan / Plant-based</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#365356] dark:text-[#A9C2C4]">
                  Cuisine / Food Style
                </label>
                <select
                  value={prefs.cuisinePreference}
                  onChange={(e) => updatePref('cuisinePreference', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                >
                  <option value="Indian home-style">Indian home-style</option>
                  <option value="South Indian & North Indian mix">South &amp; North Indian mix</option>
                  <option value="Balanced global home cooking">Balanced global home cooking</option>
                  <option value="Quick everyday staples">Quick everyday staples</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#365356] dark:text-[#A9C2C4]">
                  Budget Level
                </label>
                <select
                  value={prefs.budgetLevel}
                  onChange={(e) => updatePref('budgetLevel', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                >
                  <option value="Limited / budget-friendly">Limited / budget-friendly</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#365356] dark:text-[#A9C2C4]">
                  Cooking Time
                </label>
                <select
                  value={prefs.cookingTime}
                  onChange={(e) => updatePref('cookingTime', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                >
                  <option value="Under 15 minutes">Under 15 minutes</option>
                  <option value="15–30 minutes">15–30 minutes</option>
                  <option value="30–45 minutes">30–45 minutes</option>
                  <option value="Batch / meal prep friendly">Batch / meal prep friendly</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#365356] dark:text-[#A9C2C4]">
                  Preferred Meal Focus
                </label>
                <select
                  value={prefs.mealType}
                  onChange={(e) => updatePref('mealType', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                >
                  <option value="Full day (Breakfast, Lunch, Dinner & Snacks)">
                    Full day (All meals)
                  </option>
                  <option value="Breakfast & snacks">Breakfast &amp; snacks</option>
                  <option value="Lunch & tiffin ideas">Lunch &amp; tiffin ideas</option>
                  <option value="Light balanced dinners">Light balanced dinners</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#365356] dark:text-[#A9C2C4]">
                  General Wellness Goal
                </label>
                <input
                  type="text"
                  value={prefs.wellnessGoal}
                  onChange={(e) => updatePref('wellnessGoal', e.target.value)}
                  placeholder="e.g., Steady energy, better digestion"
                  className="w-full px-3 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#365356] dark:text-[#A9C2C4]">
                  Foods You Enjoy
                </label>
                <input
                  type="text"
                  value={prefs.foodsEnjoyed}
                  onChange={(e) => updatePref('foodsEnjoyed', e.target.value)}
                  placeholder="e.g., Dal, paneer, oats, seasonal greens"
                  className="w-full px-3 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#365356] dark:text-[#A9C2C4]">
                  Foods You Avoid / Restrictions
                </label>
                <input
                  type="text"
                  value={prefs.foodsAvoided}
                  onChange={(e) => updatePref('foodsAvoided', e.target.value)}
                  placeholder="e.g., Mushrooms, lactose, peanuts"
                  className="w-full px-3 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-medium text-[#365356] dark:text-[#A9C2C4]">
                  Additional Context or Medical Nutrition Note (Optional)
                </label>
                <input
                  type="text"
                  value={prefs.notes}
                  onChange={(e) => updatePref('notes', e.target.value)}
                  placeholder="e.g., Hostel kitchen with only an induction stove, or looking for high-fiber breakfast ideas"
                  className="w-full px-3.5 py-2 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                />
              </div>

              <div className="flex items-center gap-3">
                <select
                  aria-label="Suggestion detail level"
                  value={prefs.detailLevel}
                  onChange={(e) =>
                    updatePref('detailLevel', e.target.value as 'simple' | 'detailed')
                  }
                  className="px-3 py-2.5 rounded-xl text-sm border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A]"
                >
                  <option value="simple">Simple</option>
                  <option value="detailed">Detailed</option>
                </select>
                <button
                  type="submit"
                  disabled={aiDisabled}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Ideas</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {error && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200"
            >
              {error}
            </div>
          )}

          {guidance && (
            <div className="space-y-5">
              <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4]">
                  <Utensils className="w-4 h-4" />
                  <span>Personalized Meal &amp; Habit Education</span>
                </div>
                <p className="text-sm text-[#173032] dark:text-[#DCEBEC] leading-relaxed">
                  {guidance.summary}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                  {(
                    [
                      ['Breakfast', guidance.mealIdeas.breakfast],
                      ['Lunch', guidance.mealIdeas.lunch],
                      ['Dinner', guidance.mealIdeas.dinner],
                      ['Snacks', guidance.mealIdeas.snacks],
                    ] as const
                  ).map(([mealLabel, items]) => (
                    <div
                      key={mealLabel}
                      className="p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#E5F0EE] dark:border-[#1E3235] space-y-2"
                    >
                      <h3 className="font-display text-sm font-semibold text-[#0F2426] dark:text-white">
                        {mealLabel}
                      </h3>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-4">
                        {items.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
                    Affordable Balanced Food Combinations
                  </h3>
                  <ul className="space-y-2 text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-5">
                    {guidance.indianCombinations.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
                    Weekly Inspiration
                  </h3>
                  <ul className="space-y-2 text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-5">
                    {guidance.weeklyInspiration.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-5 space-y-3">
                  <h3 className="inline-flex items-center gap-2 font-display text-base font-semibold text-[#0F2426] dark:text-white">
                    <Droplets className="w-4 h-4 text-[#0D9488] dark:text-[#5EEAD4]" />
                    <span>Hydration Education</span>
                  </h3>
                  <ul className="space-y-2 text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-5">
                    {guidance.hydrationTips.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
                    Daily Routine &amp; Habit Recommendations
                  </h3>
                  <ul className="space-y-2 text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-5">
                    {guidance.habitRecommendations.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200">
                <Info className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{guidance.professionalGuidanceNotice}</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Daily Habit Tracker Tab */
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0F2426] dark:text-white">
                  Today&apos;s Habit Check-In ({today})
                </h2>
                <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                  Click any habit below to log completion for today. Saved privately in your browser.
                </p>
              </div>
              <div className="font-mono tabular-nums text-sm font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
                {completedToday.length} / {CORE_HABITS.length} completed
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CORE_HABITS.map((habit) => {
                const done = completedToday.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => toggleHabitToday(habit.id)}
                    className={`p-4 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                      done
                        ? 'bg-[#E6F6F3] border-[#8DD3C7] dark:bg-[#153133] dark:border-[#28595C]'
                        : 'bg-[#F8FCFB] border-[#E1EEEC] hover:bg-[#EFF8F6] dark:bg-[#0E1A1C] dark:border-[#1E3235] dark:hover:bg-[#162628]'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0 text-[#0D9488] dark:text-[#5EEAD4]" />
                    ) : (
                      <Circle className="w-5 h-5 mt-0.5 shrink-0 text-[#8CA8AA]" />
                    )}
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-[#0F2426] dark:text-white">
                        {habit.label}
                      </div>
                      <div className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                        {habit.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7-Day Real Consistency Grid */}
          <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4 overflow-x-auto">
            <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
              Last 7 Days Consistency
            </h2>
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-[#E5F0EE] dark:border-[#1E3235] text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                  <th className="py-2 pr-4 font-medium">Habit</th>
                  {last7Days.map((day) => (
                    <th key={day.iso} className="py-2 px-2 text-center font-medium">
                      <div>{day.label}</div>
                      <div className="font-mono text-[10px] opacity-75">{day.iso.slice(5)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF5F3] dark:divide-[#192A2D] text-xs">
                {CORE_HABITS.map((habit) => (
                  <tr key={habit.id}>
                    <td className="py-3 pr-4 font-medium text-[#173032] dark:text-[#DCEBEC]">
                      {habit.label}
                    </td>
                    {last7Days.map((day) => {
                      const done = (habitsByDate[day.iso] ?? []).includes(habit.id);
                      return (
                        <td key={day.iso} className="py-3 px-2 text-center">
                          <span
                            aria-label={`${habit.label} on ${day.iso}: ${done ? 'Completed' : 'Not logged'}`}
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-lg ${
                              done
                                ? 'bg-[#0D9488] text-white'
                                : 'bg-[#EFF6F4] text-[#8CA8AA] dark:bg-[#162628] dark:text-[#4D6B6E]'
                            }`}
                          >
                            {done ? '✓' : '·'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
