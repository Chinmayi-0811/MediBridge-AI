import mysql from 'mysql2/promise';

let pool: mysql.Pool | null = null;
let mysqlReady = false;
let mysqlError: string | null = null;

export function isMysqlConfigured(): boolean {
  return Boolean(process.env.MYSQL_HOST?.trim() && process.env.MYSQL_DATABASE?.trim());
}

export function isMysqlReady(): boolean {
  return mysqlReady;
}

export function getMysqlStatusMessage(): string | null {
  return mysqlError;
}

export function getMysqlPool(): mysql.Pool | null {
  return pool;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS user_preferences (
    profile_key VARCHAR(64) PRIMARY KEY,
    display_name VARCHAR(60) NOT NULL DEFAULT '',
    gender VARCHAR(20) NOT NULL DEFAULT 'female',
    is_signed_in BOOLEAN NOT NULL DEFAULT FALSE,
    theme ENUM('light', 'dark') NOT NULL DEFAULT 'light',
    nutrition_requests_count INT NOT NULL DEFAULT 0,
    assistant_sessions_count INT NOT NULL DEFAULT 0,
    report_reviews_count INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS habit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_key VARCHAR(64) NOT NULL,
    log_date VARCHAR(10) NOT NULL,
    habit_id VARCHAR(40) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_profile_date_habit (profile_key, log_date, habit_id)
  )`,
  `CREATE TABLE IF NOT EXISTS claim_reviews (
    id VARCHAR(64) PRIMARY KEY,
    profile_key VARCHAR(64) NOT NULL,
    source_platform VARCHAR(80) NULL,
    claim_submitted TEXT NOT NULL,
    verdict VARCHAR(80) NOT NULL,
    analysis_json JSON NOT NULL,
    reported_reason VARCHAR(255) NULL,
    reported_at VARCHAR(40) NULL,
    created_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS cycle_entries (
    id VARCHAR(64) PRIMARY KEY,
    profile_key VARCHAR(64) NOT NULL,
    entry_date VARCHAR(10) NOT NULL,
    is_period_day BOOLEAN NOT NULL DEFAULT FALSE,
    flow_level VARCHAR(20) NULL,
    symptoms_json JSON NOT NULL,
    notes TEXT NOT NULL,
    UNIQUE KEY uniq_profile_cycle_date (profile_key, entry_date)
  )`,
  `CREATE TABLE IF NOT EXISTS learning_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_key VARCHAR(64) NOT NULL,
    item_type ENUM('flashcard', 'article') NOT NULL,
    item_id VARCHAR(64) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_profile_learning (profile_key, item_type, item_id)
  )`,
  `CREATE TABLE IF NOT EXISTS quiz_attempts (
    id VARCHAR(64) PRIMARY KEY,
    profile_key VARCHAR(64) NOT NULL,
    category_id VARCHAR(64) NOT NULL,
    category_title VARCHAR(120) NOT NULL,
    score INT NOT NULL,
    total INT NOT NULL,
    completed_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS activity_logs (
    id VARCHAR(64) PRIMARY KEY,
    profile_key VARCHAR(64) NOT NULL,
    activity_type VARCHAR(32) NOT NULL,
    title VARCHAR(180) NOT NULL,
    detail VARCHAR(255) NOT NULL,
    dedupe_key VARCHAR(160) NULL,
    created_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sleep_logs (
    id VARCHAR(64) PRIMARY KEY,
    profile_key VARCHAR(64) NOT NULL,
    log_date VARCHAR(10) NOT NULL,
    bedtime VARCHAR(10) NOT NULL,
    wake_time VARCHAR(10) NOT NULL,
    hours_slept DECIMAL(4,2) NOT NULL,
    quality VARCHAR(20) NOT NULL,
    UNIQUE KEY uniq_profile_sleep_date (profile_key, log_date)
  )`,
  `CREATE TABLE IF NOT EXISTS heart_rate_logs (
    id VARCHAR(64) PRIMARY KEY,
    profile_key VARCHAR(64) NOT NULL,
    bpm INT NOT NULL,
    context_note VARCHAR(120) NOT NULL,
    recorded_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS hydration_logs (
    profile_key VARCHAR(64) NOT NULL,
    log_date VARCHAR(10) NOT NULL,
    glasses INT NOT NULL DEFAULT 0,
    PRIMARY KEY (profile_key, log_date)
  )`,
];

export async function initMysql(): Promise<void> {
  if (!isMysqlConfigured()) {
    mysqlReady = false;
    mysqlError = null;
    return;
  }

  const host = process.env.MYSQL_HOST!.trim();
  const port = Number(process.env.MYSQL_PORT) || 3306;
  const user = process.env.MYSQL_USER?.trim() || 'root';
  const password = process.env.MYSQL_PASSWORD ?? '';
  const database = process.env.MYSQL_DATABASE!.trim();

  // Validate database identifier safely before using in CREATE DATABASE
  if (!/^[a-zA-Z0-9_]{1,64}$/.test(database)) {
    mysqlReady = false;
    mysqlError = 'Invalid MYSQL_DATABASE name. Use letters, numbers, or underscores only.';
    return;
  }

  try {
    // Ensure database exists when connecting locally
    const bootstrapConn = await mysql.createConnection({ host, port, user, password });
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConn.end();

    pool = mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
    });

    for (const stmt of SCHEMA_STATEMENTS) {
      await pool.query(stmt);
    }

    // Migrate pre-existing user_preferences tables safely (ignore ER_DUP_FIELDNAME 1060)
    const migrations = [
      `ALTER TABLE user_preferences ADD COLUMN gender VARCHAR(20) NOT NULL DEFAULT 'female'`,
      `ALTER TABLE user_preferences ADD COLUMN is_signed_in BOOLEAN NOT NULL DEFAULT FALSE`,
    ];
    for (const alterSql of migrations) {
      try {
        await pool.query(alterSql);
      } catch (migrationErr: unknown) {
        const errno = (migrationErr as { errno?: number })?.errno;
        if (errno !== 1060) throw migrationErr;
      }
    }

    await pool.execute(
      `INSERT IGNORE INTO user_preferences (profile_key, display_name, gender, is_signed_in, theme) VALUES (?, '', 'female', FALSE, 'light')`,
      ['default']
    );

    mysqlReady = true;
    mysqlError = null;
    console.log(`MediBridge AI connected to local MySQL database "${database}"`);
  } catch (err) {
    mysqlReady = false;
    mysqlError =
      err instanceof Error
        ? `MySQL unavailable (${err.message}). Using browser local storage.`
        : 'MySQL unavailable. Using browser local storage.';
    console.warn(mysqlError);
  }
}
