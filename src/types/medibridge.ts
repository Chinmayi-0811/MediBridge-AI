export type NavSection =
  | 'dashboard'
  | 'assistant'
  | 'claims'
  | 'nutrition'
  | 'womens'
  | 'learning'
  | 'report'
  | 'progress'
  | 'privacy';

export type GenderAvatar = 'female' | 'male' | 'neutral';

export type HabitId =
  | 'sleep'
  | 'hydration'
  | 'movement'
  | 'balanced_meals'
  | 'stress'
  | 'personal_wellness';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  keyPoints?: string[];
  followUpQuestions?: string[];
  doctorQuestions?: string[];
  emergencyNotice?: string | null;
  timestamp: string;
}

export type ClaimVerdict =
  | 'Generally supported'
  | 'Misleading'
  | 'Unsupported'
  | 'Contradicted by established evidence'
  | 'Uncertain or insufficient evidence';

export interface ClaimAnalysisResult {
  claimSubmitted: string;
  verdict: ClaimVerdict;
  confidenceAndLimitations: string;
  whatItGetsRight: string;
  whatIsMisleadingOrIncorrect: string;
  simpleExplanation: string;
  scientificContext: string;
  evidenceNeeded: string;
  potentialRedFlags: string[];
  saferNextSteps: string[];
  doctorQuestions: string[];
  sourcesNote: string;
}

export interface ClaimHistoryItem {
  id: string;
  createdAt: string;
  sourcePlatform?: string;
  analysis: ClaimAnalysisResult;
  reportedMisleading?: {
    reason: string;
    reportedAt: string;
  };
}

export interface NutritionPreferencesInput {
  dietType: string;
  cuisinePreference: string;
  budgetLevel: string;
  foodsEnjoyed: string;
  foodsAvoided: string;
  wellnessGoal: string;
  mealType: string;
  cookingTime: string;
  dietaryRestrictions: string;
  detailLevel: 'simple' | 'detailed';
  notes: string;
}

export interface NutritionGuidanceResult {
  summary: string;
  mealIdeas: {
    breakfast: string[];
    lunch: string[];
    dinner: string[];
    snacks: string[];
  };
  indianCombinations: string[];
  hydrationTips: string[];
  habitRecommendations: string[];
  weeklyInspiration: string[];
  professionalGuidanceNotice: string;
}

export interface WomensWellnessResult {
  topic: string;
  explanation: string;
  keyTakeaways: string[];
  whenToSeekCare: string[];
  doctorQuestions: string[];
  disclaimer: string;
}

export interface CycleEntry {
  id: string;
  date: string; // YYYY-MM-DD
  isPeriodDay: boolean;
  flowLevel?: 'Light' | 'Moderate' | 'Heavy' | 'Spotting';
  symptoms: string[];
  notes: string;
}

export interface MedicalReportAnalysisResult {
  summary: string;
  medicalTerms: Array<{ term: string; plainExplanation: string }>;
  referenceRangeEducation: string;
  highlightedValuesFromReport: Array<{
    label: string;
    reportedValue: string;
    reportFlag: string;
    educationalNote: string;
  }>;
  contextNote: string;
  doctorQuestions: string[];
}

export interface QuizAttempt {
  id: string;
  categoryId: string;
  categoryTitle: string;
  score: number;
  total: number;
  completedAt: string;
}

export interface SleepLog {
  id: string;
  date: string; // YYYY-MM-DD
  bedtime: string; // HH:MM
  wakeTime: string; // HH:MM
  hoursSlept: number;
  quality: 'Restful' | 'Okay' | 'Light';
}

export interface HeartRateLog {
  id: string;
  bpm: number;
  contextNote: string;
  recordedAt: string;
}

export type ActivityType =
  | 'assistant'
  | 'claim'
  | 'nutrition'
  | 'habit'
  | 'womens'
  | 'learning'
  | 'report'
  | 'wellness';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  timestamp: string;
  dedupeKey?: string;
}

export interface ApiHealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  quotaExhausted: boolean;
  quotaMessage: string | null;
  model: string;
  mysqlConnected?: boolean;
}
