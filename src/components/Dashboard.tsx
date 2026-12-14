import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Droplets,
  Edit3,
  FileText,
  Heart,
  HeartPulse,
  Lightbulb,
  MessageSquare,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Utensils,
  Wind,
} from 'lucide-react';
import { getTodayIsoDate, useMediBridge } from '../context/MediBridgeContext';
import { getDailyTip } from '../data/educationContent';
import { GenderAvatar, NavSection } from '../types/medibridge';
import { GENDER_AVATAR_OPTIONS, GenderAvatarIllustration } from './GenderAvatarIllustration';

const FEATURE_CARDS: Array<{
  id: NavSection;
  title: string;
  description: string;
  actionLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
}> = [
  {
    id: 'assistant',
    title: 'AI Health Assistant',
    description:
      'Ask everyday health and wellness questions in plain language with helpful follow-ups.',
    actionLabel: 'Open Assistant',
    icon: MessageSquare,
    tint: 'bg-[#E3F5F1] text-[#0D9488] dark:bg-[#153133] dark:text-[#5EEAD4]',
  },
  {
    id: 'claims',
    title: 'Health Claim Checker',
    description:
      'Check social media, WhatsApp, or blog health claims with calm, structured evidence context.',
    actionLabel: 'Check a Claim',
    icon: ShieldCheck,
    tint: 'bg-[#E6F2FA] text-[#1D7094] dark:bg-[#142B38] dark:text-[#7DD3FC]',
  },
  {
    id: 'nutrition',
    title: 'Nutrition & Habits',
    description:
      'Explore balanced, budget-friendly meal ideas (including Indian home cooking) and daily habits.',
    actionLabel: 'Explore Nutrition',
    icon: Utensils,
    tint: 'bg-[#E9F6EC] text-[#2F7D4E] dark:bg-[#142D1E] dark:text-[#86EFAC]',
  },
  {
    id: 'womens',
    title: "Women's Wellness",
    description:
      'Read stigma-free guides on menstrual health, PCOS awareness, and keep a private cycle log.',
    actionLabel: 'Open Wellness Hub',
    icon: Heart,
    tint: 'bg-[#FCECEF] text-[#B54962] dark:bg-[#351A22] dark:text-[#FDA4AF]',
  },
  {
    id: 'learning',
    title: 'Health Learning Center',
    description:
      'Learn at your own pace with flip flashcards, short articles, and interactive quizzes.',
    actionLabel: 'Start Learning',
    icon: BookOpen,
    tint: 'bg-[#EAF3F8] text-[#2B6F8E] dark:bg-[#152B36] dark:text-[#93C5FD]',
  },
  {
    id: 'report',
    title: 'Medical Report Companion',
    description:
      'Upload a text-based PDF to translate medical terms and prepare calm questions for your doctor.',
    actionLabel: 'Explain a Report',
    icon: FileText,
    tint: 'bg-[#ECF5F3] text-[#1B7A72] dark:bg-[#142D2B] dark:text-[#5EEAD4]',
  },
];

const QUICK_TOPICS = [
  'What is PCOS and how do doctors evaluate it?',
  'Why do people still feel tired after sleeping 8 hours?',
  'Explain insulin resistance in simple language',
  'Difference between a viral and bacterial infection',
  'What does mild dehydration feel like?',
  'Questions to ask a doctor about recurring headaches',
];

function computeSleepHours(bedtime: string, wakeTime: string): number {
  const [bh, bm] = bedtime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if (
    !Number.isFinite(bh) ||
    !Number.isFinite(bm) ||
    !Number.isFinite(wh) ||
    !Number.isFinite(wm)
  ) {
    return 8;
  }
  const bedMins = bh * 60 + bm;
  let wakeMins = wh * 60 + wm;
  if (wakeMins <= bedMins) {
    wakeMins += 24 * 60;
  }
  return Math.round(((wakeMins - bedMins) / 60) * 10) / 10;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function Dashboard() {
  const {
    displayName,
    gender,
    updateProfile,
    logoutUser,
    navigate,
    openAssistantWithTopic,
    activities,
    sleepLogs,
    logSleep,
    heartRateLogs,
    logHeartRate,
    hydrationByDate,
    setHydrationToday,
  } = useMediBridge();

  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(displayName);
  const [genderInput, setGenderInput] = useState<GenderAvatar>(gender);
  const [heroImgError, setHeroImgError] = useState(false);

  // Sleep input state
  const [bedtime, setBedtime] = useState('22:30');
  const [wakeTime, setWakeTime] = useState('06:30');
  const [sleepQuality, setSleepQuality] = useState<'Restful' | 'Okay' | 'Light'>('Restful');

  // Resting pulse input state
  const [bpmInput, setBpmInput] = useState('');
  const [bpmNote, setBpmNote] = useState('Morning rest');

  // Calm breathing pacer state (4s inhale -> 2s hold -> 6s exhale = 12s cycle)
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathTick, setBreathTick] = useState(0);

  useEffect(() => {
    if (!breathingActive) return;
    const timer = window.setInterval(() => {
      setBreathTick((t) => (t + 1) % 12);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathingActive]);

  const breathPhase = useMemo(() => {
    if (!breathingActive) {
      return { label: 'Take a quiet minute', scale: 'scale-95', secondsLeft: 0 };
    }
    if (breathTick < 4) {
      return { label: 'Breathe in slowly', scale: 'scale-110', secondsLeft: 4 - breathTick };
    }
    if (breathTick < 6) {
      return { label: 'Hold gently', scale: 'scale-110', secondsLeft: 6 - breathTick };
    }
    return { label: 'Breathe out softly', scale: 'scale-90', secondsLeft: 12 - breathTick };
  }, [breathingActive, breathTick]);

  const today = getTodayIsoDate();
  const glassesToday = hydrationByDate[today] ?? 0;
  const dailyTip = getDailyTip();
  const latestSleep = sleepLogs[0] ?? null;
  const latestPulse = heartRateLogs[0] ?? null;
  const previewHours = computeSleepHours(bedtime, wakeTime);

  const handleSaveProfile = () => {
    updateProfile(nameInput.trim() || displayName || 'Clara', genderInput);
    setEditingProfile(false);
  };

  const handleLogSleep = (e: React.FormEvent) => {
    e.preventDefault();
    logSleep({
      date: today,
      bedtime,
      wakeTime,
      hoursSlept: previewHours,
      quality: sleepQuality,
    });
  };

  const handleLogPulse = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(bpmInput);
    if (!Number.isFinite(numeric) || numeric < 30 || numeric > 220) return;
    logHeartRate(numeric, bpmNote);
    setBpmInput('');
  };

  const pulseSparklinePath = useMemo(() => {
    const recent = [...heartRateLogs].slice(0, 7).reverse();
    if (recent.length < 2) return null;
    const min = Math.min(...recent.map((r) => r.bpm), 55);
    const max = Math.max(...recent.map((r) => r.bpm), 95);
    const span = Math.max(max - min, 10);
    const points = recent.map((r, i) => {
      const x = (i / (recent.length - 1)) * 220 + 10;
      const y = 52 - ((r.bpm - min) / span) * 38;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `M ${points.join(' L ')}`;
  }, [heartRateLogs]);

  const hydrationPercent = Math.min(100, Math.round((glassesToday / 8) * 100));

  return (
    <div className="space-y-8">
      {/* Compact Serene Sanctuary Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFFFFF] via-[#F7FCFA] to-[#E8F6F2] dark:from-[#122225] dark:via-[#101D20] dark:to-[#13292B] shadow-[0_6px_28px_rgba(13,148,136,0.06)] grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#0D9488] dark:text-[#5EEAD4]">
              {getTimeGreeting()} · Your Daily Wellness Sanctuary
            </span>
            {!editingProfile ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(displayName);
                    setGenderInput(gender);
                    setEditingProfile(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-[#547274] hover:text-[#122628] dark:text-[#90AEB0] dark:hover:text-white"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit profile</span>
                </button>
                <button
                  type="button"
                  onClick={logoutUser}
                  className="text-xs font-medium text-[#0D9488] hover:underline dark:text-[#5EEAD4]"
                >
                  Switch user
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Your first name"
                  maxLength={40}
                  className="w-28 px-2.5 py-1 text-xs rounded-lg border border-[#CBE0DC] dark:border-[#2B4649] bg-white dark:bg-[#0D181A] focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
                <select
                  aria-label="Avatar style"
                  value={genderInput}
                  onChange={(e) => setGenderInput(e.target.value as GenderAvatar)}
                  className="px-2 py-1 text-xs rounded-lg border border-[#CBE0DC] dark:border-[#2B4649] bg-white dark:bg-[#0D181A]"
                >
                  {GENDER_AVATAR_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="px-2.5 py-1 text-xs font-medium rounded-lg bg-[#0D9488] text-white hover:bg-[#0B7D73]"
                >
                  Save
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 sm:gap-5">
            <div className="p-1.5 rounded-full bg-white/90 dark:bg-[#162C2F] shadow-sm border border-[#E2EFEC] dark:border-[#244145] shrink-0">
              <GenderAvatarIllustration gender={gender} size="xl" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#122628] dark:text-white">
                Hi, {displayName || 'Clara'}!
              </h1>
              <p className="text-sm text-[#466366] dark:text-[#A9C2C4] max-w-xl leading-relaxed">
                Welcome back. Track your sleep schedule, resting pulse, and daily hydration in one calm place—and get clear, trustworthy health education whenever you need it.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('assistant')}
              className="px-5 py-2.5 rounded-2xl text-sm font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] transition-colors"
            >
              Ask Health Assistant
            </button>
            <button
              type="button"
              onClick={() => navigate('claims')}
              className="px-5 py-2.5 rounded-2xl text-sm font-semibold bg-white/90 text-[#0B6E66] hover:bg-white dark:bg-[#162C2F] dark:text-[#5EEAD4] transition-colors"
            >
              Check a Health Claim
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[190px] bg-[#E5F3F0] dark:bg-[#132426]">
          {!heroImgError ? (
            <img
              src="/src/assets/images/medibridge_hero_wellness_1797093020260.jpg"
              alt="Morning sunlight over glass water carafe and fresh eucalyptus leaves"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover min-h-[190px]"
            />
          ) : (
            <div className="w-full h-full min-h-[190px] bg-gradient-to-br from-[#DDF2EE] via-[#EAF6F8] to-[#CFECE6] dark:from-[#12292B] dark:to-[#183538] flex items-center justify-center p-6">
              <span className="text-sm font-medium text-[#0B6E66] dark:text-[#5EEAD4]">
                Calm Daily Wellness
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#092022]/65 via-transparent to-transparent flex items-end p-5">
            <p className="text-xs sm:text-sm font-medium text-white/95 leading-snug">
              Restorative routines · Evidence-informed clarity · Zero cost
            </p>
          </div>
        </div>
      </section>

      {/* Immediate Above-the-Fold Rest & Wellness Trackers (Pastel-Washed, Calm Surfaces) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#122628] dark:text-white">
              Rest, Pulse &amp; Hydration Check-In
            </h2>
            <p className="text-xs text-[#547274] dark:text-[#90AEB0]">
              Gentle self-tracking for your personal rhythm (manual entries only, not a live medical sensor).
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('progress')}
            className="text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4] hover:underline"
          >
            View full progress →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {/* 1. Sleep Schedule & Hours Slept */}
          <div className="rounded-3xl p-5 bg-[#F1F8FC] dark:bg-[#112029] shadow-[0_2px_12px_rgba(30,80,120,0.04)] flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#122628] dark:text-white">
                  <span className="w-8 h-8 rounded-xl bg-white/80 text-[#2B6F8E] dark:bg-[#193240] dark:text-[#7DD3FC] flex items-center justify-center">
                    <Moon className="w-4 h-4" />
                  </span>
                  <span>Sleep Schedule</span>
                </span>
                <span className="font-mono tabular-nums text-xs text-[#4C6D7E] dark:text-[#93C5FD]">
                  {latestSleep ? `${latestSleep.hoursSlept} hrs` : 'No log yet'}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/75 dark:bg-[#162935] flex items-baseline justify-between gap-2">
                {latestSleep ? (
                  <>
                    <div>
                      <div className="font-mono tabular-nums text-2xl font-bold text-[#122628] dark:text-white">
                        {latestSleep.hoursSlept} hrs
                      </div>
                      <div className="text-[11px] text-[#4C6D7E] dark:text-[#9BB8C7]">
                        {latestSleep.bedtime} → {latestSleep.wakeTime} · {latestSleep.quality}
                      </div>
                    </div>
                    <div className="flex items-end gap-1 h-8">
                      {[...sleepLogs]
                        .slice(0, 5)
                        .reverse()
                        .map((s) => (
                          <span
                            key={s.id}
                            title={`${s.date}: ${s.hoursSlept} hrs`}
                            style={{
                              height: `${Math.min(100, Math.round((s.hoursSlept / 10) * 100))}%`,
                            }}
                            className="w-2 rounded-full bg-[#3B82A6] dark:bg-[#7DD3FC]"
                          />
                        ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#4C6D7E] dark:text-[#A9C2D0] leading-relaxed">
                    Record your bedtime &amp; wake time below to track how many hours you slept.
                  </p>
                )}
              </div>
            </div>

            <form onSubmit={handleLogSleep} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] text-[#4C6D7E] dark:text-[#9BB8C7] space-y-1">
                  <span>Bedtime</span>
                  <input
                    type="time"
                    value={bedtime}
                    onChange={(e) => setBedtime(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl text-xs font-mono bg-white/90 dark:bg-[#0E1A22] border border-[#D8E9F2] dark:border-[#243D4B]"
                  />
                </label>
                <label className="text-[11px] text-[#4C6D7E] dark:text-[#9BB8C7] space-y-1">
                  <span>Wake time</span>
                  <input
                    type="time"
                    value={wakeTime}
                    onChange={(e) => setWakeTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl text-xs font-mono bg-white/90 dark:bg-[#0E1A22] border border-[#D8E9F2] dark:border-[#243D4B]"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Sleep quality"
                  value={sleepQuality}
                  onChange={(e) => setSleepQuality(e.target.value as 'Restful' | 'Okay' | 'Light')}
                  className="px-2.5 py-1.5 rounded-xl text-xs bg-white/90 dark:bg-[#0E1A22] border border-[#D8E9F2] dark:border-[#243D4B]"
                >
                  <option value="Restful">Restful</option>
                  <option value="Okay">Okay</option>
                  <option value="Light">Light</option>
                </select>
                <button
                  type="submit"
                  className="flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold bg-[#2B6F8E] text-white hover:bg-[#235B75] transition-colors whitespace-nowrap"
                >
                  Log {previewHours}h Sleep
                </button>
              </div>
            </form>
          </div>

          {/* 2. Resting Heart Rate Check-In */}
          <div className="rounded-3xl p-5 bg-[#FDF4F6] dark:bg-[#221519] shadow-[0_2px_12px_rgba(160,60,85,0.04)] flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#122628] dark:text-white">
                  <span className="w-8 h-8 rounded-xl bg-white/80 text-[#B54962] dark:bg-[#3A2028] dark:text-[#FDA4AF] flex items-center justify-center">
                    <HeartPulse className="w-4 h-4" />
                  </span>
                  <span>Resting Pulse Log</span>
                </span>
                <span className="font-mono tabular-nums text-xs text-[#7D4E59] dark:text-[#FDA4AF]">
                  {heartRateLogs.length} saved
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/75 dark:bg-[#2C1A20] space-y-2">
                {latestPulse ? (
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="font-mono tabular-nums text-2xl font-bold text-[#122628] dark:text-white">
                        {latestPulse.bpm}
                      </span>{' '}
                      <span className="text-xs text-[#7D4E59] dark:text-[#FDA4AF]">BPM</span>
                    </div>
                    <span className="text-[11px] text-[#7D4E59] dark:text-[#FDA4AF] truncate max-w-[115px]">
                      {latestPulse.contextNote}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-[#6B4A52] dark:text-[#D1B5BC] leading-relaxed">
                    Sit quietly for 5 minutes and enter your personal resting pulse reading.
                  </p>
                )}

                <svg viewBox="0 0 240 60" className="w-full h-11 overflow-visible" aria-hidden="true">
                  {pulseSparklinePath ? (
                    <path
                      d={pulseSparklinePath}
                      fill="none"
                      stroke="#C95972"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ) : (
                    <path
                      d="M 10 38 Q 65 26 120 38 T 230 34"
                      fill="none"
                      stroke="#E7BCC6"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />
                  )}
                </svg>
              </div>
            </div>

            <form onSubmit={handleLogPulse} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="number"
                  min={30}
                  max={220}
                  value={bpmInput}
                  onChange={(e) => setBpmInput(e.target.value)}
                  placeholder="BPM (e.g. 68)"
                  className="w-28 px-2.5 py-1.5 rounded-xl text-xs font-mono bg-white/90 dark:bg-[#190F12] border border-[#F2DCE1] dark:border-[#472931]"
                />
                <input
                  type="text"
                  value={bpmNote}
                  onChange={(e) => setBpmNote(e.target.value)}
                  maxLength={60}
                  placeholder="Context"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl text-xs bg-white/90 dark:bg-[#190F12] border border-[#F2DCE1] dark:border-[#472931]"
                />
              </div>
              <button
                type="submit"
                disabled={!bpmInput || Number(bpmInput) < 30 || Number(bpmInput) > 220}
                className="w-full py-1.5 px-3 rounded-xl text-xs font-semibold bg-[#B54962] text-white hover:bg-[#9C3B52] disabled:opacity-45 transition-colors"
              >
                Save Pulse Reading
              </button>
            </form>
          </div>

          {/* 3. Daily Hydration Flow */}
          <div className="rounded-3xl p-5 bg-[#EEF9F6] dark:bg-[#112422] shadow-[0_2px_12px_rgba(13,148,136,0.05)] flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#122628] dark:text-white">
                  <span className="w-8 h-8 rounded-xl bg-white/80 text-[#0D9488] dark:bg-[#173633] dark:text-[#5EEAD4] flex items-center justify-center">
                    <Droplets className="w-4 h-4" />
                  </span>
                  <span>Hydration Flow</span>
                </span>
                <span className="font-mono tabular-nums text-xs text-[#0B6E66] dark:text-[#5EEAD4]">
                  {glassesToday * 250} ml
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/75 dark:bg-[#162E2C] flex items-center gap-4">
                <div className="relative w-12 h-16 rounded-b-xl rounded-t-md border-2 border-[#7CCAC0] dark:border-[#2C6B66] overflow-hidden bg-white dark:bg-[#0B1719] shrink-0">
                  <div
                    style={{ height: `${hydrationPercent}%` }}
                    className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0D9488] to-[#5EEAD4] transition-all duration-300"
                  />
                </div>
                <div>
                  <div className="font-mono tabular-nums text-2xl font-bold text-[#122628] dark:text-white">
                    {glassesToday} <span className="text-sm font-normal text-[#466366]">glasses</span>
                  </div>
                  <p className="text-[11px] text-[#466366] dark:text-[#90AEB0]">
                    Gentle cue: steady sips and pale-yellow urine.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Remove one glass of water"
                disabled={glassesToday <= 0}
                onClick={() => setHydrationToday(glassesToday - 1)}
                className="p-2 rounded-xl bg-white/80 dark:bg-[#173633] border border-[#D4ECE6] dark:border-[#244A46] hover:bg-white disabled:opacity-40"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setHydrationToday(glassesToday + 1)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Glass (250 ml)</span>
              </button>
            </div>
          </div>

          {/* 4. 1-Minute Guided Calm Breath */}
          <div className="rounded-3xl p-5 bg-[#F0F8F1] dark:bg-[#132318] shadow-[0_2px_12px_rgba(45,125,78,0.04)] flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#122628] dark:text-white">
                <span className="w-8 h-8 rounded-xl bg-white/80 text-[#2F7D4E] dark:bg-[#1A3523] dark:text-[#86EFAC] flex items-center justify-center">
                  <Wind className="w-4 h-4" />
                </span>
                <span>Calm Breath Reset</span>
              </span>
              <span className="text-[11px] text-[#3B6E50] dark:text-[#86EFAC]">4-2-6 rhythm</span>
            </div>

            <div className="flex flex-col items-center justify-center py-2 space-y-2.5">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <div
                  className={`w-20 h-20 rounded-full bg-gradient-to-br from-[#CBEFE3] to-[#D6EDF8] dark:from-[#1B4539] dark:to-[#183847] flex items-center justify-center transition-transform duration-1000 ease-in-out ${breathPhase.scale}`}
                >
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#0B6E66] dark:text-[#99F6E4]">
                    {breathingActive ? `${breathPhase.secondsLeft}s` : 'Calm'}
                  </span>
                </div>
              </div>
              <p className="text-xs font-medium text-[#2F5940] dark:text-[#B9E2C4]">
                {breathPhase.label}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setBreathTick(0);
                setBreathingActive((v) => !v);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-[#2F7D4E] text-white hover:bg-[#25663F] transition-colors"
            >
              {breathingActive ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Breathing</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Calm Breathing</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Daily Educational Tip */}
      <section className="bg-white dark:bg-[#111F22] border border-[#E2EFEC] dark:border-[#1D3134] rounded-3xl p-6 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#0D9488] dark:text-[#5EEAD4] font-medium">
          <span className="inline-flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5" />
            Daily Educational Tip
          </span>
          <span className="text-[#547274] dark:text-[#90AEB0]">{dailyTip.category}</span>
        </div>
        <h2 className="font-display text-base font-semibold text-[#122628] dark:text-white">
          {dailyTip.title}
        </h2>
        <p className="text-xs sm:text-sm text-[#466366] dark:text-[#A9C2C4] leading-relaxed">
          {dailyTip.body}
        </p>
      </section>

      {/* Feature Navigation Cards */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-[#122628] dark:text-white">
            Explore MediBridge Tools
          </h2>
          <button
            type="button"
            onClick={() => navigate('progress')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4] hover:underline"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>My Progress</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => navigate(card.id)}
                className="group text-left bg-white dark:bg-[#111F22] border border-[#E2EFEC] dark:border-[#1D3134] hover:border-[#0D9488] dark:hover:border-[#5EEAD4] rounded-3xl p-6 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
              >
                <div className="space-y-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${card.tint}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-semibold text-[#122628] dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#466366] dark:text-[#A9C2C4] leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4] group-hover:translate-x-0.5 transition-transform">
                  <span>{card.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick-Access Topics & Recent Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white dark:bg-[#111F22] border border-[#E2EFEC] dark:border-[#1D3134] rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#122628] dark:text-white">
              Quick-Access Health Topics
            </h2>
            <span className="text-xs text-[#547274] dark:text-[#90AEB0]">Opens AI Assistant</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => openAssistantWithTopic(topic)}
                className="text-left px-3.5 py-3 rounded-2xl bg-[#F6FAF9] hover:bg-[#E5F5F1] dark:bg-[#0E1A1C] dark:hover:bg-[#153133] border border-[#E6F1EE] dark:border-[#1D3134] text-xs font-medium text-[#1F3A3D] dark:text-[#C8DFDF] transition-colors flex items-center justify-between gap-2"
              >
                <span className="line-clamp-2">{topic}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#0D9488] dark:text-[#5EEAD4]" />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-[#111F22] border border-[#E2EFEC] dark:border-[#1D3134] rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#122628] dark:text-white">
              Recent Activities
            </h2>
            {activities.length > 0 && (
              <button
                type="button"
                onClick={() => navigate('progress')}
                className="text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4] hover:underline"
              >
                View all
              </button>
            )}
          </div>

          {activities.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-[#466366] dark:text-[#A9C2C4]">
                No activity recorded yet.
              </p>
              <p className="text-xs text-[#5E7B7E] dark:text-[#86A4A6]">
                Log last night&apos;s sleep, save a resting pulse check-in, or explore a health topic to see your timeline here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EAF3F0] dark:divide-[#1D3134]">
              {activities.slice(0, 5).map((item) => (
                <li
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#122628] dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#547274] dark:text-[#90AEB0] truncate">
                      {item.detail}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#638083] dark:text-[#7E9B9D] whitespace-nowrap shrink-0">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
