import { Type } from '@google/genai';
import {
  FREE_GEMINI_MODEL,
  GeminiServiceError,
  QUOTA_EXHAUSTED_MESSAGE,
  classifyGeminiError,
  getGeminiClient,
  isQuotaBlocked,
} from '../config/gemini.ts';

export interface AssistantTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantResult {
  answer: string;
  keyPoints: string[];
  followUpQuestions: string[];
  doctorQuestions: string[];
  emergencyNotice: string | null;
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

export interface NutritionPreferencesInput {
  dietType?: string;
  cuisinePreference?: string;
  budgetLevel?: string;
  foodsEnjoyed?: string;
  foodsAvoided?: string;
  wellnessGoal?: string;
  mealType?: string;
  cookingTime?: string;
  dietaryRestrictions?: string;
  detailLevel?: 'simple' | 'detailed';
  notes?: string;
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

function assertQuotaAvailable() {
  if (isQuotaBlocked()) {
    throw new GeminiServiceError('QUOTA_EXHAUSTED', QUOTA_EXHAUSTED_MESSAGE, 429);
  }
}

function safeParseJson<T>(rawText: string | undefined, fallbackErrorMsg: string): T {
  if (!rawText || !rawText.trim()) {
    throw new GeminiServiceError('INVALID_RESPONSE', fallbackErrorMsg, 502);
  }
  try {
    return JSON.parse(rawText.trim()) as T;
  } catch {
    throw new GeminiServiceError('INVALID_RESPONSE', fallbackErrorMsg, 502);
  }
}

export async function runHealthAssistant(
  history: AssistantTurn[],
  userMessage: string
): Promise<AssistantResult> {
  assertQuotaAvailable();
  const ai = getGeminiClient();

  const recentHistory = history.slice(-10);
  const formattedTranscript = recentHistory
    .map((turn) => `${turn.role === 'user' ? 'User' : 'Assistant'}: ${turn.content}`)
    .join('\n\n');

  const prompt = formattedTranscript
    ? `Conversation history:\n${formattedTranscript}\n\nLatest user question:\n${userMessage}`
    : userMessage;

  try {
    const response = await ai.models.generateContent({
      model: FREE_GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: [
          'You are MediBridge AI, a calm, trustworthy healthcare education assistant.',
          'Provide clear, beginner-friendly, evidence-grounded educational explanations.',
          'NEVER diagnose diseases, prescribe medications, replace clinicians, or claim to verify against live medical databases.',
          'NEVER invent citations, study names, URLs, or fabricated statistics.',
          'If the user describes emergency or urgent red-flag symptoms (such as chest pain, trouble breathing, sudden weakness/numbness, severe bleeding, suicidal thoughts, or loss of consciousness), populate emergencyNotice with clear advice to contact local emergency services immediately.',
          'Otherwise set emergencyNotice to empty string.',
          'Keep explanations well-structured, compassionate, and easy to understand.',
        ].join(' '),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description:
                'Clear, plain-language educational answer formatted in readable paragraphs.',
            },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 to 5 concise takeaways summarizing the concept.',
            },
            followUpQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 to 4 helpful follow-up educational questions the user might explore next.',
            },
            doctorQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 to 3 practical questions the user can ask a healthcare professional.',
            },
            emergencyNotice: {
              type: Type.STRING,
              description:
                'Immediate emergency guidance if red-flag symptoms are mentioned; otherwise empty string.',
            },
          },
          required: ['answer', 'keyPoints', 'followUpQuestions', 'doctorQuestions', 'emergencyNotice'],
        },
      },
    });

    const parsed = safeParseJson<Omit<AssistantResult, 'emergencyNotice'> & { emergencyNotice?: string }>(
      response.text,
      'Could not parse the AI assistant response.'
    );

    return {
      answer: parsed.answer,
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints.slice(0, 5) : [],
      followUpQuestions: Array.isArray(parsed.followUpQuestions)
        ? parsed.followUpQuestions.slice(0, 4)
        : [],
      doctorQuestions: Array.isArray(parsed.doctorQuestions)
        ? parsed.doctorQuestions.slice(0, 4)
        : [],
      emergencyNotice:
        parsed.emergencyNotice && parsed.emergencyNotice.trim().length > 0
          ? parsed.emergencyNotice.trim()
          : null,
    };
  } catch (err) {
    throw classifyGeminiError(err);
  }
}

export async function runClaimAnalysis(
  claim: string,
  sourcePlatform?: string
): Promise<ClaimAnalysisResult> {
  assertQuotaAvailable();
  const ai = getGeminiClient();

  const contextLine = sourcePlatform
    ? `Source shared by user: ${sourcePlatform}\nClaim to evaluate:\n"${claim}"`
    : `Claim to evaluate:\n"${claim}"`;

  try {
    const response = await ai.models.generateContent({
      model: FREE_GEMINI_MODEL,
      contents: contextLine,
      config: {
        systemInstruction: [
          'You are an evidence-literate health claim educator for MediBridge AI.',
          'Analyze the actual claim submitted in nuance and depth—never rely on simplistic keyword rules.',
          'Choose exactly ONE verdict from: "Generally supported", "Misleading", "Unsupported", "Contradicted by established evidence", "Uncertain or insufficient evidence".',
          'If you do not have enough certainty or context, choose "Uncertain or insufficient evidence" and explain why.',
          'NEVER invent scientific studies, journal names, author names, URLs, or fabricated statistics.',
          'For sourcesNote, honestly explain that live external medical database retrieval is not connected in this tool, and encourage checking peer-reviewed public health resources or a qualified clinician.',
          'Keep language accessible, calm, non-judgmental, and strictly educational (never diagnosing or prescribing).',
        ].join(' '),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            claimSubmitted: { type: Type.STRING },
            verdict: {
              type: Type.STRING,
              enum: [
                'Generally supported',
                'Misleading',
                'Unsupported',
                'Contradicted by established evidence',
                'Uncertain or insufficient evidence',
              ],
            },
            confidenceAndLimitations: {
              type: Type.STRING,
              description: 'Honest assessment of certainty and key limitations or missing context.',
            },
            whatItGetsRight: {
              type: Type.STRING,
              description: 'Any kernel of truth or valid general principle, or state plainly if none.',
            },
            whatIsMisleadingOrIncorrect: {
              type: Type.STRING,
              description: 'What is exaggerated, oversimplified, unsupported, or factually inaccurate.',
            },
            simpleExplanation: {
              type: Type.STRING,
              description: 'Clear explanation in everyday language.',
            },
            scientificContext: {
              type: Type.STRING,
              description:
                'Established physiology or public-health consensus context without inventing citations.',
            },
            evidenceNeeded: {
              type: Type.STRING,
              description: 'What kind of clinical or scientific evidence would be needed to evaluate it.',
            },
            potentialRedFlags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Warning signs of misinformation or safety risks in the claim.',
            },
            saferNextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Practical, safe educational next steps.',
            },
            doctorQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Thoughtful questions a user can ask a healthcare professional.',
            },
            sourcesNote: {
              type: Type.STRING,
              description:
                'Transparent note stating whether external source retrieval occurred (it did not) and recommending reliable verification paths without fabricating links.',
            },
          },
          required: [
            'claimSubmitted',
            'verdict',
            'confidenceAndLimitations',
            'whatItGetsRight',
            'whatIsMisleadingOrIncorrect',
            'simpleExplanation',
            'scientificContext',
            'evidenceNeeded',
            'potentialRedFlags',
            'saferNextSteps',
            'doctorQuestions',
            'sourcesNote',
          ],
        },
      },
    });

    const parsed = safeParseJson<ClaimAnalysisResult>(
      response.text,
      'Could not parse the health claim analysis.'
    );
    return {
      ...parsed,
      claimSubmitted: claim,
    };
  } catch (err) {
    throw classifyGeminiError(err);
  }
}

export async function runNutritionGuidance(
  prefs: NutritionPreferencesInput
): Promise<NutritionGuidanceResult> {
  assertQuotaAvailable();
  const ai = getGeminiClient();

  const detailMode = prefs.detailLevel === 'detailed' ? 'detailed' : 'simple and concise';
  const prompt = [
    `Create personalized educational nutrition and healthy habit guidance (${detailMode} level).`,
    prefs.dietType ? `Diet preference: ${prefs.dietType}` : '',
    prefs.cuisinePreference ? `Cuisine preference: ${prefs.cuisinePreference}` : '',
    prefs.budgetLevel ? `Budget level: ${prefs.budgetLevel}` : '',
    prefs.foodsEnjoyed ? `Foods enjoyed: ${prefs.foodsEnjoyed}` : '',
    prefs.foodsAvoided ? `Foods avoided: ${prefs.foodsAvoided}` : '',
    prefs.wellnessGoal ? `General wellness goal: ${prefs.wellnessGoal}` : '',
    prefs.mealType ? `Preferred meal focus: ${prefs.mealType}` : '',
    prefs.cookingTime ? `Cooking time preference: ${prefs.cookingTime}` : '',
    prefs.dietaryRestrictions ? `Dietary restrictions / health notes: ${prefs.dietaryRestrictions}` : '',
    prefs.notes ? `Additional user request: ${prefs.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const response = await ai.models.generateContent({
      model: FREE_GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: [
          'You are a practical, culturally thoughtful nutrition and wellness educator for MediBridge AI.',
          'Tailor every suggestion directly to the user preferences provided—do not produce generic boilerplate.',
          'Include practical affordable Indian food combinations when Indian preferences or budget-friendly meals are requested, or helpful balanced ideas matching their cuisine.',
          'NEVER recommend extreme diets, prolonged fasting, weight-loss guarantees, or supplements as medical treatment.',
          'If the user mentions diabetes, kidney disease, pregnancy, eating disorders, or medical dietary restrictions, strongly advise working with a registered dietitian or physician in professionalGuidanceNotice.',
          'Keep recommendations balanced, realistic, and educational.',
        ].join(' '),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'Explanation of how these suggestions fit the user preferences.',
            },
            mealIdeas: {
              type: Type.OBJECT,
              properties: {
                breakfast: { type: Type.ARRAY, items: { type: Type.STRING } },
                lunch: { type: Type.ARRAY, items: { type: Type.STRING } },
                dinner: { type: Type.ARRAY, items: { type: Type.STRING } },
                snacks: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['breakfast', 'lunch', 'dinner', 'snacks'],
            },
            indianCombinations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Practical, affordable Indian balanced meal pairings.',
            },
            hydrationTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            habitRecommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            weeklyInspiration: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Simple ideas to rotate across a week without rigid dieting.',
            },
            professionalGuidanceNotice: {
              type: Type.STRING,
              description:
                'Clear notice advising registered dietitian or clinician guidance for medical conditions or specialized nutrition.',
            },
          },
          required: [
            'summary',
            'mealIdeas',
            'indianCombinations',
            'hydrationTips',
            'habitRecommendations',
            'weeklyInspiration',
            'professionalGuidanceNotice',
          ],
        },
      },
    });

    return safeParseJson<NutritionGuidanceResult>(
      response.text,
      'Could not parse the nutrition guidance response.'
    );
  } catch (err) {
    throw classifyGeminiError(err);
  }
}

export async function runWomensWellnessQA(
  topic: string,
  question: string
): Promise<WomensWellnessResult> {
  assertQuotaAvailable();
  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: FREE_GEMINI_MODEL,
      contents: `Topic context: ${topic}\nUser question: ${question}`,
      config: {
        systemInstruction: [
          "You are a respectful, supportive women's health educator for MediBridge AI.",
          'Provide clear, stigma-free educational information about menstrual health, PCOS awareness, hygiene, menopause, pregnancy wellness, and hormonal literacy.',
          'NEVER diagnose PCOS, infertility, pregnancy complications, hormonal disorders, or any medical condition.',
          'NEVER claim that symptoms alone establish a diagnosis.',
          'Always include practical red-flag awareness on when to seek care from an OB/GYN or qualified clinician.',
        ].join(' '),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            explanation: { type: Type.STRING },
            keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
            whenToSeekCare: { type: Type.ARRAY, items: { type: Type.STRING } },
            doctorQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            disclaimer: { type: Type.STRING },
          },
          required: [
            'topic',
            'explanation',
            'keyTakeaways',
            'whenToSeekCare',
            'doctorQuestions',
            'disclaimer',
          ],
        },
      },
    });

    return safeParseJson<WomensWellnessResult>(
      response.text,
      "Could not parse the women's wellness response."
    );
  } catch (err) {
    throw classifyGeminiError(err);
  }
}

export async function runMedicalReportAnalysis(
  extractedText: string
): Promise<MedicalReportAnalysisResult> {
  assertQuotaAvailable();
  const ai = getGeminiClient();

  // Cap character length safely for free-tier context limits while keeping key report sections.
  const boundedText = extractedText.slice(0, 18000);

  try {
    const response = await ai.models.generateContent({
      model: FREE_GEMINI_MODEL,
      contents: `Extracted text from an uploaded medical/lab report PDF:\n\n---\n${boundedText}\n---`,
      config: {
        systemInstruction: [
          'You are a careful medical terminology educator for MediBridge AI.',
          'Help the user understand words, abbreviations, and general concepts found in the report text.',
          'NEVER diagnose any disease or condition.',
          'NEVER prescribe or adjust medications, and NEVER advise stopping prescribed treatment.',
          'NEVER claim that an uploaded report is "normal" or "abnormal" overall.',
          'NEVER guarantee that AI interpretation is complete or accurate.',
          'Only list values in highlightedValuesFromReport if the report text itself explicitly labels or marks a value as high, low, flagged, or outside its printed reference interval—otherwise leave that array empty.',
          'Always emphasize that laboratory reference ranges and interpretation depend on individual clinical context, lab methods, and clinician review.',
        ].join(' '),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description:
                'High-level educational overview of what type of document this appears to be without diagnosing or declaring normal/abnormal.',
            },
            medicalTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  plainExplanation: { type: Type.STRING },
                },
                required: ['term', 'plainExplanation'],
              },
              description: 'Key medical terms or lab abbreviations found in the text explained simply.',
            },
            referenceRangeEducation: {
              type: Type.STRING,
              description:
                'Plain-language explanation of what laboratory reference ranges mean in general.',
            },
            highlightedValuesFromReport: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  reportedValue: { type: Type.STRING },
                  reportFlag: { type: Type.STRING },
                  educationalNote: { type: Type.STRING },
                },
                required: ['label', 'reportedValue', 'reportFlag', 'educationalNote'],
              },
              description:
                'Values explicitly marked high/low/flagged by the report text itself; empty if none clearly marked.',
            },
            contextNote: {
              type: Type.STRING,
              description:
                'Reminder that reference ranges vary by lab and require clinician interpretation alongside medical history.',
            },
            doctorQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Helpful, neutral questions the user can bring to their clinician.',
            },
          },
          required: [
            'summary',
            'medicalTerms',
            'referenceRangeEducation',
            'highlightedValuesFromReport',
            'contextNote',
            'doctorQuestions',
          ],
        },
      },
    });

    return safeParseJson<MedicalReportAnalysisResult>(
      response.text,
      'Could not parse the medical report explanation.'
    );
  } catch (err) {
    throw classifyGeminiError(err);
  }
}
