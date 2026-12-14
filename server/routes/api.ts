import express, { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { extractText } from 'unpdf';
import {
  FREE_GEMINI_MODEL,
  GeminiServiceError,
  QUOTA_EXHAUSTED_MESSAGE,
  isApiConfigured,
  isQuotaBlocked,
} from '../config/gemini.ts';
import { isMysqlReady } from '../config/db.ts';
import {
  AssistantTurn,
  NutritionPreferencesInput,
  runClaimAnalysis,
  runHealthAssistant,
  runMedicalReportAnalysis,
  runNutritionGuidance,
  runWomensWellnessQA,
} from '../services/aiService.ts';

const router = express.Router();

const MAX_PDF_BYTES = 8 * 1024 * 1024; // 8 MB strict limit

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PDF_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const extOk = file.originalname.toLowerCase().endsWith('.pdf');
    const mimeOk =
      file.mimetype === 'application/pdf' || file.mimetype === 'application/x-pdf';
    if (!extOk || !mimeOk) {
      cb(new Error('INVALID_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

router.get('/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    aiConfigured: isApiConfigured(),
    quotaExhausted: isQuotaBlocked(),
    quotaMessage: isQuotaBlocked() ? QUOTA_EXHAUSTED_MESSAGE : null,
    model: FREE_GEMINI_MODEL,
    mysqlConnected: isMysqlReady(),
  });
});

router.post('/ai/assistant', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body as { message?: unknown; history?: unknown };
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message || message.length < 2) {
      res.status(400).json({
        error: 'Please enter a health or wellness question.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }
    if (message.length > 2000) {
      res.status(400).json({
        error: 'Question is too long. Please keep it under 2,000 characters.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    const sanitizedHistory: AssistantTurn[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is AssistantTurn =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as AssistantTurn).role === 'user' ||
                (item as AssistantTurn).role === 'assistant') &&
              typeof (item as AssistantTurn).content === 'string'
          )
          .slice(-10)
          .map((item) => ({
            role: item.role,
            content: item.content.slice(0, 2000),
          }))
      : [];

    const result = await runHealthAssistant(sanitizedHistory, message);
    res.json({ result });
  } catch (err) {
    next(err);
  }
});

router.post('/ai/claim-check', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body as { claim?: unknown; sourcePlatform?: unknown };
    const claim = typeof body.claim === 'string' ? body.claim.trim() : '';
    const sourcePlatform =
      typeof body.sourcePlatform === 'string' ? body.sourcePlatform.trim().slice(0, 80) : undefined;

    if (!claim || claim.length < 5) {
      res.status(400).json({
        error: 'Please enter a health claim (at least 5 characters) to analyze.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }
    if (claim.length > 2500) {
      res.status(400).json({
        error: 'Claim text is too long. Please keep it under 2,500 characters.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    const result = await runClaimAnalysis(claim, sourcePlatform);
    res.json({ result });
  } catch (err) {
    next(err);
  }
});

router.post('/ai/nutrition', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const raw = (req.body ?? {}) as Record<string, unknown>;
    const cleanField = (val: unknown, max = 300) =>
      typeof val === 'string' ? val.trim().slice(0, max) : undefined;

    const prefs: NutritionPreferencesInput = {
      dietType: cleanField(raw.dietType, 100),
      cuisinePreference: cleanField(raw.cuisinePreference, 120),
      budgetLevel: cleanField(raw.budgetLevel, 100),
      foodsEnjoyed: cleanField(raw.foodsEnjoyed, 400),
      foodsAvoided: cleanField(raw.foodsAvoided, 400),
      wellnessGoal: cleanField(raw.wellnessGoal, 200),
      mealType: cleanField(raw.mealType, 100),
      cookingTime: cleanField(raw.cookingTime, 100),
      dietaryRestrictions: cleanField(raw.dietaryRestrictions, 300),
      detailLevel: raw.detailLevel === 'detailed' ? 'detailed' : 'simple',
      notes: cleanField(raw.notes, 600),
    };

    const hasAnyInput = Object.entries(prefs).some(
      ([key, value]) => key !== 'detailLevel' && Boolean(value && value.length > 0)
    );

    if (!hasAnyInput) {
      res.status(400).json({
        error: 'Please choose at least one preference or describe what you are looking for.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    const result = await runNutritionGuidance(prefs);
    res.json({ result });
  } catch (err) {
    next(err);
  }
});

router.post('/ai/womens-wellness', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body as { topic?: unknown; question?: unknown };
    const topic =
      typeof body.topic === 'string' && body.topic.trim()
        ? body.topic.trim().slice(0, 120)
        : "General Women's Wellness";
    const question = typeof body.question === 'string' ? body.question.trim() : '';

    if (!question || question.length < 3) {
      res.status(400).json({
        error: "Please enter a women's wellness question to explore.",
        code: 'VALIDATION_ERROR',
      });
      return;
    }
    if (question.length > 1500) {
      res.status(400).json({
        error: 'Question is too long. Please keep it under 1,500 characters.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    const result = await runWomensWellnessQA(topic, question);
    res.json({ result });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/ai/report-companion',
  (req: Request, res: Response, next: NextFunction) => {
    upload.single('report')(req, res, (uploadErr: unknown) => {
      if (uploadErr instanceof multer.MulterError) {
        if (uploadErr.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({
            error: 'File exceeds the 8 MB maximum limit. Please upload a smaller PDF.',
            code: 'FILE_TOO_LARGE',
          });
          return;
        }
        res.status(400).json({
          error: 'Could not process the uploaded file.',
          code: 'UPLOAD_ERROR',
        });
        return;
      }
      if (uploadErr instanceof Error && uploadErr.message === 'INVALID_FILE_TYPE') {
        res.status(400).json({
          error: 'Unsupported file type. Only PDF files (.pdf) are accepted.',
          code: 'INVALID_FILE_TYPE',
        });
        return;
      }
      if (uploadErr) {
        next(uploadErr);
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const file = req.file;
      if (!file || !file.buffer || file.buffer.length === 0) {
        res.status(400).json({
          error: 'Please select a PDF report file to analyze.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      // Verify PDF magic bytes (%PDF-) on the server
      const header = file.buffer.subarray(0, 5).toString('ascii');
      if (header !== '%PDF-') {
        res.status(400).json({
          error: 'Invalid PDF file signature. Please upload a valid selectable-text PDF.',
          code: 'INVALID_FILE_TYPE',
        });
        return;
      }

      const extraction = await extractText(new Uint8Array(file.buffer), { mergePages: true });
      const rawText = typeof extraction.text === 'string' ? extraction.text : '';
      const cleanedText = rawText.replace(/\s+/g, ' ').trim();

      if (cleanedText.length < 25) {
        res.status(422).json({
          error:
            'No selectable text could be extracted from this PDF. Scanned image-only PDFs are not supported; please upload a digital PDF containing selectable text.',
          code: 'NO_SELECTABLE_TEXT',
        });
        return;
      }

      // Ephemeral processing only: extracted text is passed directly to Gemini and never persisted or logged.
      const result = await runMedicalReportAnalysis(cleanedText);
      res.json({
        result,
        pageCount: extraction.totalPages,
        characterCount: Math.min(cleanedText.length, 18000),
      });
    } catch (err) {
      next(err);
    }
  }
);

router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof GeminiServiceError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
    });
    return;
  }

  // Never log secrets or sensitive uploaded text
  res.status(500).json({
    error: 'An unexpected server error occurred. Please try again.',
    code: 'INTERNAL_ERROR',
  });
});

export default router;
