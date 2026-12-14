import express, { NextFunction, Request, Response } from 'express';
import { RowDataPacket } from 'mysql2/promise';
import { getMysqlPool, isMysqlReady } from '../config/db.ts';

const router = express.Router();
const PROFILE_KEY = 'default';

const VALID_HABITS = new Set([
  'sleep',
  'hydration',
  'movement',
  'balanced_meals',
  'stress',
  'personal_wellness',
]);

function requireMysql(_req: Request, res: Response, next: NextFunction) {
  if (!isMysqlReady() || !getMysqlPool()) {
    res.status(503).json({
      error: 'MySQL is not configured or not connected.',
      code: 'MYSQL_UNAVAILABLE',
    });
    return;
  }
  next();
}

router.use(requireMysql);

router.get('/state', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;

    const [prefRows] = await pool.execute<RowDataPacket[]>(
      'SELECT display_name, gender, is_signed_in, theme, nutrition_requests_count, assistant_sessions_count, report_reviews_count FROM user_preferences WHERE profile_key = ?',
      [PROFILE_KEY]
    );
    const pref = prefRows[0] ?? {
      display_name: '',
      gender: 'female',
      is_signed_in: 0,
      theme: 'light',
      nutrition_requests_count: 0,
      assistant_sessions_count: 0,
      report_reviews_count: 0,
    };

    const [habitRows] = await pool.execute<RowDataPacket[]>(
      'SELECT log_date, habit_id FROM habit_logs WHERE profile_key = ? ORDER BY log_date DESC',
      [PROFILE_KEY]
    );
    const habitsByDate: Record<string, string[]> = {};
    for (const row of habitRows) {
      const dateStr = String(row.log_date);
      if (!habitsByDate[dateStr]) habitsByDate[dateStr] = [];
      habitsByDate[dateStr].push(String(row.habit_id));
    }

    const [claimRows] = await pool.execute<RowDataPacket[]>(
      'SELECT id, created_at, source_platform, analysis_json, reported_reason, reported_at FROM claim_reviews WHERE profile_key = ? ORDER BY created_at DESC LIMIT 30',
      [PROFILE_KEY]
    );
    const claimHistory = claimRows.map((row) => {
      const analysis =
        typeof row.analysis_json === 'string'
          ? JSON.parse(row.analysis_json)
          : row.analysis_json;
      return {
        id: String(row.id),
        createdAt: String(row.created_at),
        sourcePlatform: row.source_platform ? String(row.source_platform) : undefined,
        analysis,
        reportedMisleading: row.reported_reason
          ? {
              reason: String(row.reported_reason),
              reportedAt: String(row.reported_at ?? row.created_at),
            }
          : undefined,
      };
    });

    const [cycleRows] = await pool.execute<RowDataPacket[]>(
      'SELECT id, entry_date, is_period_day, flow_level, symptoms_json, notes FROM cycle_entries WHERE profile_key = ? ORDER BY entry_date ASC',
      [PROFILE_KEY]
    );
    const cycleEntries = cycleRows.map((row) => ({
      id: String(row.id),
      date: String(row.entry_date),
      isPeriodDay: Boolean(row.is_period_day),
      flowLevel: row.flow_level ? String(row.flow_level) : undefined,
      symptoms:
        typeof row.symptoms_json === 'string'
          ? JSON.parse(row.symptoms_json)
          : row.symptoms_json ?? [],
      notes: String(row.notes ?? ''),
    }));

    const [learningRows] = await pool.execute<RowDataPacket[]>(
      'SELECT item_type, item_id FROM learning_items WHERE profile_key = ?',
      [PROFILE_KEY]
    );
    const exploredFlashcards: string[] = [];
    const readArticles: string[] = [];
    for (const row of learningRows) {
      if (row.item_type === 'flashcard') exploredFlashcards.push(String(row.item_id));
      if (row.item_type === 'article') readArticles.push(String(row.item_id));
    }

    const [quizRows] = await pool.execute<RowDataPacket[]>(
      'SELECT id, category_id, category_title, score, total, completed_at FROM quiz_attempts WHERE profile_key = ? ORDER BY completed_at DESC LIMIT 40',
      [PROFILE_KEY]
    );
    const quizAttempts = quizRows.map((row) => ({
      id: String(row.id),
      categoryId: String(row.category_id),
      categoryTitle: String(row.category_title),
      score: Number(row.score),
      total: Number(row.total),
      completedAt: String(row.completed_at),
    }));

    const [activityRows] = await pool.execute<RowDataPacket[]>(
      'SELECT id, activity_type, title, detail, dedupe_key, created_at FROM activity_logs WHERE profile_key = ? ORDER BY created_at DESC LIMIT 60',
      [PROFILE_KEY]
    );
    const activities = activityRows.map((row) => ({
      id: String(row.id),
      type: String(row.activity_type),
      title: String(row.title),
      detail: String(row.detail),
      dedupeKey: row.dedupe_key ? String(row.dedupe_key) : undefined,
      timestamp: String(row.created_at),
    }));

    const [sleepRows] = await pool.execute<RowDataPacket[]>(
      'SELECT id, log_date, bedtime, wake_time, hours_slept, quality FROM sleep_logs WHERE profile_key = ? ORDER BY log_date DESC LIMIT 30',
      [PROFILE_KEY]
    );
    const sleepLogs = sleepRows.map((row) => ({
      id: String(row.id),
      date: String(row.log_date),
      bedtime: String(row.bedtime),
      wakeTime: String(row.wake_time),
      hoursSlept: Number(row.hours_slept),
      quality: String(row.quality) as 'Restful' | 'Okay' | 'Light',
    }));

    const [hrRows] = await pool.execute<RowDataPacket[]>(
      'SELECT id, bpm, context_note, recorded_at FROM heart_rate_logs WHERE profile_key = ? ORDER BY recorded_at DESC LIMIT 30',
      [PROFILE_KEY]
    );
    const heartRateLogs = hrRows.map((row) => ({
      id: String(row.id),
      bpm: Number(row.bpm),
      contextNote: String(row.context_note ?? ''),
      recordedAt: String(row.recorded_at),
    }));

    const [hydrationRows] = await pool.execute<RowDataPacket[]>(
      'SELECT log_date, glasses FROM hydration_logs WHERE profile_key = ?',
      [PROFILE_KEY]
    );
    const hydrationByDate: Record<string, number> = {};
    for (const row of hydrationRows) {
      hydrationByDate[String(row.log_date)] = Number(row.glasses);
    }

    const validGender =
      pref.gender === 'male' || pref.gender === 'neutral' || pref.gender === 'female'
        ? pref.gender
        : 'female';

    res.json({
      displayName: String(pref.display_name ?? ''),
      gender: validGender,
      isSignedIn: Boolean(pref.is_signed_in),
      theme: pref.theme === 'dark' ? 'dark' : 'light',
      nutritionRequestsCount: Number(pref.nutrition_requests_count ?? 0),
      assistantSessionsCount: Number(pref.assistant_sessions_count ?? 0),
      reportReviewsCount: Number(pref.report_reviews_count ?? 0),
      habitsByDate,
      claimHistory,
      cycleEntries,
      exploredFlashcards,
      readArticles,
      quizAttempts,
      activities,
      sleepLogs,
      heartRateLogs,
      hydrationByDate,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/preferences', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as {
      displayName?: unknown;
      gender?: unknown;
      isSignedIn?: unknown;
      theme?: unknown;
    };
    if (typeof body.displayName === 'string') {
      await pool.execute(
        'UPDATE user_preferences SET display_name = ? WHERE profile_key = ?',
        [body.displayName.trim().slice(0, 40), PROFILE_KEY]
      );
    }
    if (body.gender === 'female' || body.gender === 'male' || body.gender === 'neutral') {
      await pool.execute('UPDATE user_preferences SET gender = ? WHERE profile_key = ?', [
        body.gender,
        PROFILE_KEY,
      ]);
    }
    if (typeof body.isSignedIn === 'boolean') {
      await pool.execute('UPDATE user_preferences SET is_signed_in = ? WHERE profile_key = ?', [
        body.isSignedIn ? 1 : 0,
        PROFILE_KEY,
      ]);
    }
    if (body.theme === 'light' || body.theme === 'dark') {
      await pool.execute('UPDATE user_preferences SET theme = ? WHERE profile_key = ?', [
        body.theme,
        PROFILE_KEY,
      ]);
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/habits/toggle', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as { date?: unknown; habitId?: unknown };
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const habitId = typeof body.habitId === 'string' ? body.habitId.trim() : '';

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !VALID_HABITS.has(habitId)) {
      res.status(400).json({ error: 'Invalid date or habit identifier.' });
      return;
    }

    const [existing] = await pool.execute<RowDataPacket[]>(
      'SELECT id FROM habit_logs WHERE profile_key = ? AND log_date = ? AND habit_id = ?',
      [PROFILE_KEY, date, habitId]
    );

    if (existing.length > 0) {
      await pool.execute(
        'DELETE FROM habit_logs WHERE profile_key = ? AND log_date = ? AND habit_id = ?',
        [PROFILE_KEY, date, habitId]
      );
    } else {
      await pool.execute(
        'INSERT IGNORE INTO habit_logs (profile_key, log_date, habit_id) VALUES (?, ?, ?)',
        [PROFILE_KEY, date, habitId]
      );
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/claims', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as {
      id?: unknown;
      createdAt?: unknown;
      sourcePlatform?: unknown;
      analysis?: { claimSubmitted?: string; verdict?: string };
    };
    const id = typeof body.id === 'string' ? body.id.slice(0, 64) : '';
    const createdAt =
      typeof body.createdAt === 'string' ? body.createdAt.slice(0, 40) : new Date().toISOString();
    const sourcePlatform =
      typeof body.sourcePlatform === 'string' ? body.sourcePlatform.slice(0, 80) : null;
    const analysis = body.analysis;

    if (!id || !analysis || typeof analysis.claimSubmitted !== 'string' || typeof analysis.verdict !== 'string') {
      res.status(400).json({ error: 'Invalid claim payload.' });
      return;
    }

    await pool.execute(
      `INSERT INTO claim_reviews (id, profile_key, source_platform, claim_submitted, verdict, analysis_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE analysis_json = VALUES(analysis_json)`,
      [
        id,
        PROFILE_KEY,
        sourcePlatform,
        analysis.claimSubmitted.slice(0, 2500),
        analysis.verdict.slice(0, 80),
        JSON.stringify(analysis),
        createdAt,
      ]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/claims/:id/report', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const id = String(req.params.id).slice(0, 64);
    const body = req.body as { reason?: unknown };
    const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 255) : '';
    if (!reason) {
      res.status(400).json({ error: 'Reason is required.' });
      return;
    }
    await pool.execute(
      'UPDATE claim_reviews SET reported_reason = ?, reported_at = ? WHERE id = ? AND profile_key = ?',
      [reason, new Date().toISOString(), id, PROFILE_KEY]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/claims/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    await pool.execute('DELETE FROM claim_reviews WHERE id = ? AND profile_key = ?', [
      String(req.params.id).slice(0, 64),
      PROFILE_KEY,
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/cycle', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as {
      id?: unknown;
      date?: unknown;
      isPeriodDay?: unknown;
      flowLevel?: unknown;
      symptoms?: unknown;
      notes?: unknown;
    };
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Invalid date.' });
      return;
    }
    const id = typeof body.id === 'string' && body.id ? body.id.slice(0, 64) : `${Date.now()}`;
    const isPeriodDay = Boolean(body.isPeriodDay);
    const flowLevel = typeof body.flowLevel === 'string' ? body.flowLevel.slice(0, 20) : null;
    const symptoms = Array.isArray(body.symptoms)
      ? body.symptoms.filter((s): s is string => typeof s === 'string').slice(0, 12)
      : [];
    const notes = typeof body.notes === 'string' ? body.notes.slice(0, 2000) : '';

    await pool.execute(
      `INSERT INTO cycle_entries (id, profile_key, entry_date, is_period_day, flow_level, symptoms_json, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         is_period_day = VALUES(is_period_day),
         flow_level = VALUES(flow_level),
         symptoms_json = VALUES(symptoms_json),
         notes = VALUES(notes)`,
      [id, PROFILE_KEY, date, isPeriodDay ? 1 : 0, flowLevel, JSON.stringify(symptoms), notes]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/cycle/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    await pool.execute('DELETE FROM cycle_entries WHERE id = ? AND profile_key = ?', [
      String(req.params.id).slice(0, 64),
      PROFILE_KEY,
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/cycle', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    await pool.execute('DELETE FROM cycle_entries WHERE profile_key = ?', [PROFILE_KEY]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/learning', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as { itemType?: unknown; itemId?: unknown };
    if (
      (body.itemType !== 'flashcard' && body.itemType !== 'article') ||
      typeof body.itemId !== 'string' ||
      !body.itemId.trim()
    ) {
      res.status(400).json({ error: 'Invalid learning item.' });
      return;
    }
    await pool.execute(
      'INSERT IGNORE INTO learning_items (profile_key, item_type, item_id) VALUES (?, ?, ?)',
      [PROFILE_KEY, body.itemType, body.itemId.trim().slice(0, 64)]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/quizzes', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as {
      id?: unknown;
      categoryId?: unknown;
      categoryTitle?: unknown;
      score?: unknown;
      total?: unknown;
      completedAt?: unknown;
    };
    const id = typeof body.id === 'string' ? body.id.slice(0, 64) : `${Date.now()}`;
    const categoryId = typeof body.categoryId === 'string' ? body.categoryId.slice(0, 64) : '';
    const categoryTitle =
      typeof body.categoryTitle === 'string' ? body.categoryTitle.slice(0, 120) : '';
    const score = Number(body.score);
    const total = Number(body.total);
    const completedAt =
      typeof body.completedAt === 'string'
        ? body.completedAt.slice(0, 40)
        : new Date().toISOString();

    if (!categoryId || !categoryTitle || !Number.isFinite(score) || !Number.isFinite(total)) {
      res.status(400).json({ error: 'Invalid quiz attempt.' });
      return;
    }

    await pool.execute(
      'INSERT IGNORE INTO quiz_attempts (id, profile_key, category_id, category_title, score, total, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, PROFILE_KEY, categoryId, categoryTitle, score, total, completedAt]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/counters', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as { field?: unknown };
    if (body.field === 'nutrition') {
      await pool.execute(
        'UPDATE user_preferences SET nutrition_requests_count = nutrition_requests_count + 1 WHERE profile_key = ?',
        [PROFILE_KEY]
      );
    } else if (body.field === 'assistant') {
      await pool.execute(
        'UPDATE user_preferences SET assistant_sessions_count = assistant_sessions_count + 1 WHERE profile_key = ?',
        [PROFILE_KEY]
      );
    } else if (body.field === 'report') {
      await pool.execute(
        'UPDATE user_preferences SET report_reviews_count = report_reviews_count + 1 WHERE profile_key = ?',
        [PROFILE_KEY]
      );
    } else {
      res.status(400).json({ error: 'Invalid counter field.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/activity', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as {
      id?: unknown;
      type?: unknown;
      title?: unknown;
      detail?: unknown;
      dedupeKey?: unknown;
      timestamp?: unknown;
    };
    const id = typeof body.id === 'string' ? body.id.slice(0, 64) : `${Date.now()}`;
    const type = typeof body.type === 'string' ? body.type.slice(0, 32) : 'learning';
    const title = typeof body.title === 'string' ? body.title.slice(0, 180) : '';
    const detail = typeof body.detail === 'string' ? body.detail.slice(0, 255) : '';
    const dedupeKey = typeof body.dedupeKey === 'string' ? body.dedupeKey.slice(0, 160) : null;
    const timestamp =
      typeof body.timestamp === 'string' ? body.timestamp.slice(0, 40) : new Date().toISOString();

    if (!title) {
      res.status(400).json({ error: 'Activity title is required.' });
      return;
    }

    if (dedupeKey) {
      const [existing] = await pool.execute<RowDataPacket[]>(
        'SELECT id FROM activity_logs WHERE profile_key = ? AND dedupe_key = ?',
        [PROFILE_KEY, dedupeKey]
      );
      if (existing.length > 0) {
        res.json({ ok: true, deduped: true });
        return;
      }
    }

    await pool.execute(
      'INSERT INTO activity_logs (id, profile_key, activity_type, title, detail, dedupe_key, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, PROFILE_KEY, type, title, detail, dedupeKey, timestamp]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/sleep', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as {
      id?: unknown;
      date?: unknown;
      bedtime?: unknown;
      wakeTime?: unknown;
      hoursSlept?: unknown;
      quality?: unknown;
    };
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const bedtime = typeof body.bedtime === 'string' ? body.bedtime.trim().slice(0, 10) : '';
    const wakeTime = typeof body.wakeTime === 'string' ? body.wakeTime.trim().slice(0, 10) : '';
    const hoursSlept = Number(body.hoursSlept);
    const quality =
      body.quality === 'Restful' || body.quality === 'Okay' || body.quality === 'Light'
        ? body.quality
        : 'Okay';

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !bedtime ||
      !wakeTime ||
      !Number.isFinite(hoursSlept) ||
      hoursSlept < 0.5 ||
      hoursSlept > 24
    ) {
      res.status(400).json({ error: 'Invalid sleep log data.' });
      return;
    }

    const id = typeof body.id === 'string' && body.id ? body.id.slice(0, 64) : `${Date.now()}`;
    await pool.execute(
      `INSERT INTO sleep_logs (id, profile_key, log_date, bedtime, wake_time, hours_slept, quality)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         bedtime = VALUES(bedtime),
         wake_time = VALUES(wake_time),
         hours_slept = VALUES(hours_slept),
         quality = VALUES(quality)`,
      [id, PROFILE_KEY, date, bedtime, wakeTime, hoursSlept, quality]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/heart-rate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as {
      id?: unknown;
      bpm?: unknown;
      contextNote?: unknown;
      recordedAt?: unknown;
    };
    const bpm = Math.round(Number(body.bpm));
    if (!Number.isFinite(bpm) || bpm < 30 || bpm > 220) {
      res.status(400).json({ error: 'BPM must be between 30 and 220.' });
      return;
    }
    const id = typeof body.id === 'string' && body.id ? body.id.slice(0, 64) : `${Date.now()}`;
    const contextNote =
      typeof body.contextNote === 'string' ? body.contextNote.trim().slice(0, 120) : '';
    const recordedAt =
      typeof body.recordedAt === 'string'
        ? body.recordedAt.slice(0, 40)
        : new Date().toISOString();

    await pool.execute(
      'INSERT INTO heart_rate_logs (id, profile_key, bpm, context_note, recorded_at) VALUES (?, ?, ?, ?, ?)',
      [id, PROFILE_KEY, bpm, contextNote, recordedAt]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/hydration', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    const body = req.body as { date?: unknown; glasses?: unknown };
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const glasses = Math.round(Number(body.glasses));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(glasses) || glasses < 0 || glasses > 30) {
      res.status(400).json({ error: 'Invalid hydration data.' });
      return;
    }
    await pool.execute(
      `INSERT INTO hydration_logs (profile_key, log_date, glasses)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE glasses = VALUES(glasses)`,
      [PROFILE_KEY, date, glasses]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/history', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getMysqlPool()!;
    await pool.execute('DELETE FROM habit_logs WHERE profile_key = ?', [PROFILE_KEY]);
    await pool.execute('DELETE FROM claim_reviews WHERE profile_key = ?', [PROFILE_KEY]);
    await pool.execute('DELETE FROM cycle_entries WHERE profile_key = ?', [PROFILE_KEY]);
    await pool.execute('DELETE FROM learning_items WHERE profile_key = ?', [PROFILE_KEY]);
    await pool.execute('DELETE FROM quiz_attempts WHERE profile_key = ?', [PROFILE_KEY]);
    await pool.execute('DELETE FROM activity_logs WHERE profile_key = ?', [PROFILE_KEY]);
    await pool.execute('DELETE FROM sleep_logs WHERE profile_key = ?', [PROFILE_KEY]);
    await pool.execute('DELETE FROM heart_rate_logs WHERE profile_key = ?', [PROFILE_KEY]);
    await pool.execute('DELETE FROM hydration_logs WHERE profile_key = ?', [PROFILE_KEY]);
    await pool.execute(
      'UPDATE user_preferences SET nutrition_requests_count = 0, assistant_sessions_count = 0, report_reviews_count = 0 WHERE profile_key = ?',
      [PROFILE_KEY]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.use((_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  res.status(500).json({
    error: 'Database operation failed.',
    code: 'MYSQL_ERROR',
  });
});

export default router;
