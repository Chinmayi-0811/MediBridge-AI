-- MediBridge AI — Local Free MySQL Schema
-- Compatible with MySQL 8.0+ (Community Edition, XAMPP, MAMP, or Docker)
-- Medical report PDFs and extracted text are strictly ephemeral and NEVER stored in MySQL.

CREATE DATABASE IF NOT EXISTS medibridge_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE medibridge_ai;

CREATE TABLE IF NOT EXISTS user_preferences (
  profile_key VARCHAR(64) PRIMARY KEY,
  display_name VARCHAR(60) NOT NULL DEFAULT '',
  gender VARCHAR(20) NOT NULL DEFAULT 'female',
  is_signed_in BOOLEAN NOT NULL DEFAULT FALSE,
  theme ENUM('light', 'dark') NOT NULL DEFAULT 'light',
  nutrition_requests_count INT NOT NULL DEFAULT 0,
  assistant_sessions_count INT NOT NULL DEFAULT 0,
  report_reviews_count INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS habit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  profile_key VARCHAR(64) NOT NULL,
  log_date DATE NOT NULL,
  habit_id VARCHAR(40) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_profile_date_habit (profile_key, log_date, habit_id)
);

CREATE TABLE IF NOT EXISTS claim_reviews (
  id VARCHAR(64) PRIMARY KEY,
  profile_key VARCHAR(64) NOT NULL,
  source_platform VARCHAR(80) NULL,
  claim_submitted TEXT NOT NULL,
  verdict VARCHAR(80) NOT NULL,
  analysis_json JSON NOT NULL,
  reported_reason VARCHAR(255) NULL,
  reported_at VARCHAR(40) NULL,
  created_at VARCHAR(40) NOT NULL,
  INDEX idx_claim_profile (profile_key, created_at)
);

CREATE TABLE IF NOT EXISTS cycle_entries (
  id VARCHAR(64) PRIMARY KEY,
  profile_key VARCHAR(64) NOT NULL,
  entry_date DATE NOT NULL,
  is_period_day BOOLEAN NOT NULL DEFAULT FALSE,
  flow_level VARCHAR(20) NULL,
  symptoms_json JSON NOT NULL,
  notes TEXT NOT NULL,
  UNIQUE KEY uniq_profile_cycle_date (profile_key, entry_date)
);

CREATE TABLE IF NOT EXISTS learning_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  profile_key VARCHAR(64) NOT NULL,
  item_type ENUM('flashcard', 'article') NOT NULL,
  item_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_profile_learning (profile_key, item_type, item_id)
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id VARCHAR(64) PRIMARY KEY,
  profile_key VARCHAR(64) NOT NULL,
  category_id VARCHAR(64) NOT NULL,
  category_title VARCHAR(120) NOT NULL,
  score INT NOT NULL,
  total INT NOT NULL,
  completed_at VARCHAR(40) NOT NULL,
  INDEX idx_quiz_profile (profile_key, completed_at)
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id VARCHAR(64) PRIMARY KEY,
  profile_key VARCHAR(64) NOT NULL,
  activity_type VARCHAR(32) NOT NULL,
  title VARCHAR(180) NOT NULL,
  detail VARCHAR(255) NOT NULL,
  dedupe_key VARCHAR(160) NULL,
  created_at VARCHAR(40) NOT NULL,
  INDEX idx_activity_profile (profile_key, created_at)
);

CREATE TABLE IF NOT EXISTS sleep_logs (
  id VARCHAR(64) PRIMARY KEY,
  profile_key VARCHAR(64) NOT NULL,
  log_date VARCHAR(10) NOT NULL,
  bedtime VARCHAR(10) NOT NULL,
  wake_time VARCHAR(10) NOT NULL,
  hours_slept DECIMAL(4,2) NOT NULL,
  quality VARCHAR(20) NOT NULL,
  UNIQUE KEY uniq_profile_sleep_date (profile_key, log_date)
);

CREATE TABLE IF NOT EXISTS heart_rate_logs (
  id VARCHAR(64) PRIMARY KEY,
  profile_key VARCHAR(64) NOT NULL,
  bpm INT NOT NULL,
  context_note VARCHAR(120) NOT NULL,
  recorded_at VARCHAR(40) NOT NULL,
  INDEX idx_hr_profile (profile_key, recorded_at)
);

CREATE TABLE IF NOT EXISTS hydration_logs (
  profile_key VARCHAR(64) NOT NULL,
  log_date VARCHAR(10) NOT NULL,
  glasses INT NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, log_date)
);
