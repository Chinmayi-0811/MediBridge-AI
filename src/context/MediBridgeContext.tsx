import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityItem,
  ActivityType,
  ClaimHistoryItem,
  CycleEntry,
  GenderAvatar,
  HabitId,
  HeartRateLog,
  NavSection,
  QuizAttempt,
  SleepLog,
} from '../types/medibridge';
import { fetchApiHealth, fetchMysqlState, postMysqlJson } from '../services/apiClient';

export const QUOTA_EXHAUSTED_NOTICE =
  'The free AI usage limit has been reached. MediBridge AI will resume when free access becomes available. No payment is required.';

interface StoredState {
  displayName: string;
  gender: GenderAvatar;
  isSignedIn: boolean;
  theme: 'light' | 'dark';
  habitsByDate: Record<string, HabitId[]>;
  claimHistory: ClaimHistoryItem[];
  cycleEntries: CycleEntry[];
  exploredFlashcards: string[];
  readArticles: string[];
  quizAttempts: QuizAttempt[];
  nutritionRequestsCount: number;
  assistantSessionsCount: number;
  reportReviewsCount: number;
  activities: ActivityItem[];
  sleepLogs: SleepLog[];
  heartRateLogs: HeartRateLog[];
  hydrationByDate: Record<string, number>;
}

const STORAGE_KEY = 'medibridge_ai_state_v1';

const defaultStoredState: StoredState = {
  displayName: '',
  gender: 'female',
  isSignedIn: false,
  theme: 'light',
  habitsByDate: {},
  claimHistory: [],
  cycleEntries: [],
  exploredFlashcards: [],
  readArticles: [],
  quizAttempts: [],
  nutritionRequestsCount: 0,
  assistantSessionsCount: 0,
  reportReviewsCount: 0,
  activities: [],
  sleepLogs: [],
  heartRateLogs: [],
  hydrationByDate: {},
};

function loadStoredState(): StoredState {
  if (typeof window === 'undefined') return defaultStoredState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStoredState;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    const parsedName = typeof parsed.displayName === 'string' ? parsed.displayName : '';
    const parsedGender: GenderAvatar =
      parsed.gender === 'male' || parsed.gender === 'neutral' || parsed.gender === 'female'
        ? parsed.gender
        : 'female';
    const parsedSignedIn =
      typeof parsed.isSignedIn === 'boolean' ? parsed.isSignedIn : Boolean(parsedName.trim());
    return {
      ...defaultStoredState,
      ...parsed,
      displayName: parsedName,
      gender: parsedGender,
      isSignedIn: parsedSignedIn,
      habitsByDate: parsed.habitsByDate ?? {},
      claimHistory: Array.isArray(parsed.claimHistory) ? parsed.claimHistory : [],
      cycleEntries: Array.isArray(parsed.cycleEntries) ? parsed.cycleEntries : [],
      exploredFlashcards: Array.isArray(parsed.exploredFlashcards)
        ? parsed.exploredFlashcards
        : [],
      readArticles: Array.isArray(parsed.readArticles) ? parsed.readArticles : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      sleepLogs: Array.isArray(parsed.sleepLogs) ? parsed.sleepLogs : [],
      heartRateLogs: Array.isArray(parsed.heartRateLogs) ? parsed.heartRateLogs : [],
      hydrationByDate: parsed.hydrationByDate ?? {},
    };
  } catch {
    return defaultStoredState;
  }
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface MediBridgeContextValue {
  activeSection: NavSection;
  navigate: (section: NavSection) => void;
  assistantPrefill: string | null;
  openAssistantWithTopic: (prompt: string) => void;
  clearAssistantPrefill: () => void;

  displayName: string;
  gender: GenderAvatar;
  isSignedIn: boolean;
  setDisplayName: (name: string) => void;
  loginUser: (name: string, gender: GenderAvatar) => void;
  logoutUser: () => void;
  updateProfile: (name: string, gender: GenderAvatar) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  isOnline: boolean;
  aiConfigured: boolean;
  quotaExhausted: boolean;
  markQuotaExhausted: () => void;

  habitsByDate: Record<string, HabitId[]>;
  toggleHabitToday: (habitId: HabitId) => void;

  claimHistory: ClaimHistoryItem[];
  addClaimToHistory: (item: ClaimHistoryItem) => void;
  reportMisleadingClaim: (claimId: string, reason: string) => void;
  deleteClaimHistoryItem: (claimId: string) => void;

  cycleEntries: CycleEntry[];
  saveCycleEntry: (entry: CycleEntry) => void;
  deleteCycleEntry: (id: string) => void;
  clearCycleData: () => void;

  exploredFlashcards: string[];
  markFlashcardExplored: (cardId: string) => void;
  readArticles: string[];
  markArticleRead: (articleId: string) => void;
  quizAttempts: QuizAttempt[];
  recordQuizAttempt: (attempt: QuizAttempt) => void;

  nutritionRequestsCount: number;
  incrementNutritionRequests: (summaryLabel: string) => void;
  assistantSessionsCount: number;
  recordAssistantQuestion: (questionPreview: string) => void;
  reportReviewsCount: number;
  recordReportReview: () => void;

  activities: ActivityItem[];
  sleepLogs: SleepLog[];
  logSleep: (entry: Omit<SleepLog, 'id'>) => void;
  heartRateLogs: HeartRateLog[];
  logHeartRate: (bpm: number, contextNote: string) => void;
  hydrationByDate: Record<string, number>;
  setHydrationToday: (glasses: number) => void;
  clearAllHistory: () => void;
}

const MediBridgeContext = createContext<MediBridgeContextValue | null>(null);

export function MediBridgeProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredState>(() => loadStoredState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [assistantPrefill, setAssistantPrefill] = useState<string | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [aiConfigured, setAiConfigured] = useState<boolean>(true);
  const [quotaExhausted, setQuotaExhausted] = useState<boolean>(false);
  const [mysqlConnected, setMysqlConnected] = useState<boolean>(false);

  // Sync dark mode class cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  // Monitor network connectivity
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Check server AI and MySQL status once on mount
  useEffect(() => {
    fetchApiHealth()
      .then((status) => {
        setAiConfigured(status.aiConfigured);
        setQuotaExhausted(status.quotaExhausted);
        if (status.mysqlConnected) {
          setMysqlConnected(true);
          fetchMysqlState()
            .then((dbState) => {
              setState((prev) => ({
                ...prev,
                ...(dbState as Partial<StoredState>),
              }));
            })
            .catch(() => {
              // Fall back cleanly to local state if fetch fails
            });
        }
      })
      .catch(() => {
        // Keep optimistic defaults; individual requests handle network/server errors cleanly
      });
  }, []);

  const appendActivity = useCallback(
    (
      prev: StoredState,
      type: ActivityType,
      title: string,
      detail: string,
      dedupeKey?: string
    ): ActivityItem[] => {
      if (dedupeKey && prev.activities.some((a) => a.dedupeKey === dedupeKey)) {
        return prev.activities;
      }
      const next: ActivityItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type,
        title,
        detail,
        timestamp: new Date().toISOString(),
        dedupeKey,
      };
      return [next, ...prev.activities].slice(0, 60);
    },
    []
  );

  const navigate = useCallback((section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAssistantWithTopic = useCallback((prompt: string) => {
    setAssistantPrefill(prompt);
    setActiveSection('assistant');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const clearAssistantPrefill = useCallback(() => {
    setAssistantPrefill(null);
  }, []);

  const setDisplayName = useCallback(
    (name: string) => {
      const cleaned = name.slice(0, 40);
      setState((prev) => ({ ...prev, displayName: cleaned }));
      if (mysqlConnected) {
        void postMysqlJson('/preferences', 'PATCH', { displayName: cleaned });
      }
    },
    [mysqlConnected]
  );

  const loginUser = useCallback(
    (name: string, gender: GenderAvatar) => {
      const cleaned = name.trim().slice(0, 40) || 'Clara';
      setState((prev) => ({
        ...prev,
        displayName: cleaned,
        gender,
        isSignedIn: true,
      }));
      setActiveSection('dashboard');
      if (mysqlConnected) {
        void postMysqlJson('/preferences', 'PATCH', {
          displayName: cleaned,
          gender,
          isSignedIn: true,
        });
      }
    },
    [mysqlConnected]
  );

  const logoutUser = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isSignedIn: false,
    }));
    if (mysqlConnected) {
      void postMysqlJson('/preferences', 'PATCH', { isSignedIn: false });
    }
  }, [mysqlConnected]);

  const updateProfile = useCallback(
    (name: string, gender: GenderAvatar) => {
      const cleaned = name.trim().slice(0, 40);
      setState((prev) => ({
        ...prev,
        displayName: cleaned || prev.displayName,
        gender,
      }));
      if (mysqlConnected) {
        void postMysqlJson('/preferences', 'PATCH', {
          ...(cleaned ? { displayName: cleaned } : {}),
          gender,
        });
      }
    },
    [mysqlConnected]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const nextTheme = prev.theme === 'light' ? 'dark' : 'light';
      if (mysqlConnected) {
        void postMysqlJson('/preferences', 'PATCH', { theme: nextTheme });
      }
      return {
        ...prev,
        theme: nextTheme,
      };
    });
  }, [mysqlConnected]);

  const markQuotaExhausted = useCallback(() => {
    setQuotaExhausted(true);
  }, []);

  const toggleHabitToday = useCallback(
    (habitId: HabitId) => {
      const today = getTodayIsoDate();
      setState((prev) => {
        const current = prev.habitsByDate[today] ?? [];
        const exists = current.includes(habitId);
        const updated = exists
          ? current.filter((h) => h !== habitId)
          : [...current, habitId];
        const activities = exists
          ? prev.activities
          : appendActivity(
              prev,
              'habit',
              'Completed wellness habit',
              `Checked off ${habitId.replace('_', ' ')} for ${today}`,
              `habit:${today}:${habitId}`
            );
        if (mysqlConnected) {
          void postMysqlJson('/habits/toggle', 'POST', { date: today, habitId });
          if (!exists && activities !== prev.activities && activities[0]) {
            void postMysqlJson('/activity', 'POST', activities[0]);
          }
        }
        return {
          ...prev,
          habitsByDate: {
            ...prev.habitsByDate,
            [today]: updated,
          },
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const addClaimToHistory = useCallback(
    (item: ClaimHistoryItem) => {
      setState((prev) => {
        const activities = appendActivity(
          prev,
          'claim',
          `Checked claim: ${item.analysis.verdict}`,
          item.analysis.claimSubmitted.slice(0, 90),
          `claim:${item.id}`
        );
        if (mysqlConnected) {
          void postMysqlJson('/claims', 'POST', item);
          if (activities[0]) void postMysqlJson('/activity', 'POST', activities[0]);
        }
        return {
          ...prev,
          claimHistory: [item, ...prev.claimHistory].slice(0, 30),
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const reportMisleadingClaim = useCallback(
    (claimId: string, reason: string) => {
      setState((prev) => ({
        ...prev,
        claimHistory: prev.claimHistory.map((item) =>
          item.id === claimId
            ? {
                ...item,
                reportedMisleading: {
                  reason,
                  reportedAt: new Date().toISOString(),
                },
              }
            : item
        ),
      }));
      if (mysqlConnected) {
        void postMysqlJson(`/claims/${encodeURIComponent(claimId)}/report`, 'PATCH', { reason });
      }
    },
    [mysqlConnected]
  );

  const deleteClaimHistoryItem = useCallback(
    (claimId: string) => {
      setState((prev) => ({
        ...prev,
        claimHistory: prev.claimHistory.filter((c) => c.id !== claimId),
      }));
      if (mysqlConnected) {
        void postMysqlJson(`/claims/${encodeURIComponent(claimId)}`, 'DELETE');
      }
    },
    [mysqlConnected]
  );

  const saveCycleEntry = useCallback(
    (entry: CycleEntry) => {
      setState((prev) => {
        const filtered = prev.cycleEntries.filter((e) => e.date !== entry.date);
        const activities = appendActivity(
          prev,
          'womens',
          'Updated private cycle note',
          `Logged entry for ${entry.date}`,
          `cycle:${entry.date}`
        );
        if (mysqlConnected) {
          void postMysqlJson('/cycle', 'POST', entry);
          if (activities !== prev.activities && activities[0]) {
            void postMysqlJson('/activity', 'POST', activities[0]);
          }
        }
        return {
          ...prev,
          cycleEntries: [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date)),
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const deleteCycleEntry = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        cycleEntries: prev.cycleEntries.filter((e) => e.id !== id),
      }));
      if (mysqlConnected) {
        void postMysqlJson(`/cycle/${encodeURIComponent(id)}`, 'DELETE');
      }
    },
    [mysqlConnected]
  );

  const clearCycleData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      cycleEntries: [],
    }));
    if (mysqlConnected) {
      void postMysqlJson('/cycle', 'DELETE');
    }
  }, [mysqlConnected]);

  const markFlashcardExplored = useCallback(
    (cardId: string) => {
      setState((prev) => {
        if (prev.exploredFlashcards.includes(cardId)) return prev;
        const activities = appendActivity(
          prev,
          'learning',
          'Explored health flashcard',
          'Reviewed concept card in Learning Center',
          `fc:${cardId}`
        );
        if (mysqlConnected) {
          void postMysqlJson('/learning', 'POST', { itemType: 'flashcard', itemId: cardId });
          if (activities !== prev.activities && activities[0]) {
            void postMysqlJson('/activity', 'POST', activities[0]);
          }
        }
        return {
          ...prev,
          exploredFlashcards: [...prev.exploredFlashcards, cardId],
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const markArticleRead = useCallback(
    (articleId: string) => {
      setState((prev) => {
        if (prev.readArticles.includes(articleId)) return prev;
        const activities = appendActivity(
          prev,
          'learning',
          'Completed health article',
          'Finished reading guide in Learning Center',
          `art:${articleId}`
        );
        if (mysqlConnected) {
          void postMysqlJson('/learning', 'POST', { itemType: 'article', itemId: articleId });
          if (activities !== prev.activities && activities[0]) {
            void postMysqlJson('/activity', 'POST', activities[0]);
          }
        }
        return {
          ...prev,
          readArticles: [...prev.readArticles, articleId],
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const recordQuizAttempt = useCallback(
    (attempt: QuizAttempt) => {
      setState((prev) => {
        const activities = appendActivity(
          prev,
          'learning',
          `Quiz: ${attempt.categoryTitle}`,
          `Scored ${attempt.score}/${attempt.total}`,
          `quiz:${attempt.id}`
        );
        if (mysqlConnected) {
          void postMysqlJson('/quizzes', 'POST', attempt);
          if (activities[0]) void postMysqlJson('/activity', 'POST', activities[0]);
        }
        return {
          ...prev,
          quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 40),
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const incrementNutritionRequests = useCallback(
    (summaryLabel: string) => {
      setState((prev) => {
        const activities = appendActivity(
          prev,
          'nutrition',
          'Generated nutrition guidance',
          summaryLabel.slice(0, 90)
        );
        if (mysqlConnected) {
          void postMysqlJson('/counters', 'POST', { field: 'nutrition' });
          if (activities[0]) void postMysqlJson('/activity', 'POST', activities[0]);
        }
        return {
          ...prev,
          nutritionRequestsCount: prev.nutritionRequestsCount + 1,
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const recordAssistantQuestion = useCallback(
    (questionPreview: string) => {
      const today = getTodayIsoDate();
      setState((prev) => {
        const activities = appendActivity(
          prev,
          'assistant',
          'Asked AI Health Assistant',
          questionPreview.slice(0, 90),
          `assistant:${today}:${questionPreview.slice(0, 40).toLowerCase()}`
        );
        if (mysqlConnected) {
          void postMysqlJson('/counters', 'POST', { field: 'assistant' });
          if (activities !== prev.activities && activities[0]) {
            void postMysqlJson('/activity', 'POST', activities[0]);
          }
        }
        return {
          ...prev,
          assistantSessionsCount: prev.assistantSessionsCount + 1,
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const recordReportReview = useCallback(() => {
    setState((prev) => {
      const activities = appendActivity(
        prev,
        'report',
        'Reviewed medical terminology guide',
        'Ephemeral PDF terminology explanation (report text not stored)'
      );
      if (mysqlConnected) {
        void postMysqlJson('/counters', 'POST', { field: 'report' });
        if (activities[0]) void postMysqlJson('/activity', 'POST', activities[0]);
      }
      return {
        ...prev,
        reportReviewsCount: prev.reportReviewsCount + 1,
        // Explicitly omit any extracted medical report text or values for privacy
        activities,
      };
    });
  }, [appendActivity, mysqlConnected]);

  const logSleep = useCallback(
    (entry: Omit<SleepLog, 'id'>) => {
      const item: SleepLog = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      setState((prev) => {
        const filtered = prev.sleepLogs.filter((s) => s.date !== item.date);
        const activities = appendActivity(
          prev,
          'wellness',
          'Logged sleep schedule',
          `${item.hoursSlept} hrs (${item.bedtime}–${item.wakeTime}) · ${item.quality}`,
          `sleep:${item.date}`
        );
        if (mysqlConnected) {
          void postMysqlJson('/sleep', 'POST', item);
          if (activities !== prev.activities && activities[0]) {
            void postMysqlJson('/activity', 'POST', activities[0]);
          }
        }
        return {
          ...prev,
          sleepLogs: [item, ...filtered]
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 30),
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const logHeartRate = useCallback(
    (bpm: number, contextNote: string) => {
      const clamped = Math.min(220, Math.max(30, Math.round(bpm)));
      const item: HeartRateLog = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        bpm: clamped,
        contextNote: contextNote.trim() || 'Resting check-in',
        recordedAt: new Date().toISOString(),
      };
      setState((prev) => {
        const activities = appendActivity(
          prev,
          'wellness',
          'Logged resting pulse',
          `${item.bpm} BPM · ${item.contextNote}`
        );
        if (mysqlConnected) {
          void postMysqlJson('/heart-rate', 'POST', item);
          if (activities[0]) void postMysqlJson('/activity', 'POST', activities[0]);
        }
        return {
          ...prev,
          heartRateLogs: [item, ...prev.heartRateLogs].slice(0, 30),
          activities,
        };
      });
    },
    [appendActivity, mysqlConnected]
  );

  const setHydrationToday = useCallback(
    (glasses: number) => {
      const today = getTodayIsoDate();
      const clamped = Math.min(30, Math.max(0, Math.round(glasses)));
      setState((prev) => {
        if (mysqlConnected) {
          void postMysqlJson('/hydration', 'POST', { date: today, glasses: clamped });
        }
        return {
          ...prev,
          hydrationByDate: {
            ...prev.hydrationByDate,
            [today]: clamped,
          },
        };
      });
    },
    [mysqlConnected]
  );

  const clearAllHistory = useCallback(() => {
    setState((prev) => ({
      ...defaultStoredState,
      displayName: prev.displayName,
      gender: prev.gender,
      isSignedIn: prev.isSignedIn,
      theme: prev.theme,
    }));
    if (mysqlConnected) {
      void postMysqlJson('/history', 'DELETE');
    }
  }, [mysqlConnected]);

  return (
    <MediBridgeContext.Provider
      value={{
        activeSection,
        navigate,
        assistantPrefill,
        openAssistantWithTopic,
        clearAssistantPrefill,
        displayName: state.displayName,
        gender: state.gender,
        isSignedIn: state.isSignedIn,
        setDisplayName,
        loginUser,
        logoutUser,
        updateProfile,
        theme: state.theme,
        toggleTheme,
        isOnline,
        aiConfigured,
        quotaExhausted,
        markQuotaExhausted,
        habitsByDate: state.habitsByDate,
        toggleHabitToday,
        claimHistory: state.claimHistory,
        addClaimToHistory,
        reportMisleadingClaim,
        deleteClaimHistoryItem,
        cycleEntries: state.cycleEntries,
        saveCycleEntry,
        deleteCycleEntry,
        clearCycleData,
        exploredFlashcards: state.exploredFlashcards,
        markFlashcardExplored,
        readArticles: state.readArticles,
        markArticleRead,
        quizAttempts: state.quizAttempts,
        recordQuizAttempt,
        nutritionRequestsCount: state.nutritionRequestsCount,
        incrementNutritionRequests,
        assistantSessionsCount: state.assistantSessionsCount,
        recordAssistantQuestion,
        reportReviewsCount: state.reportReviewsCount,
        recordReportReview,
        activities: state.activities,
        sleepLogs: state.sleepLogs,
        logSleep,
        heartRateLogs: state.heartRateLogs,
        logHeartRate,
        hydrationByDate: state.hydrationByDate,
        setHydrationToday,
        clearAllHistory,
      }}
    >
      {children}
    </MediBridgeContext.Provider>
  );
}

export function useMediBridge(): MediBridgeContextValue {
  const ctx = useContext(MediBridgeContext);
  if (!ctx) {
    throw new Error('useMediBridge must be used within MediBridgeProvider');
  }
  return ctx;
}
