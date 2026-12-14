package com.medibridge.config;

import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSchemaInitializer implements CommandLineRunner {

  private static final Logger log = LoggerFactory.getLogger(DatabaseSchemaInitializer.class);

  private final JdbcTemplate jdbcTemplate;
  private final String mysqlHost;
  private final String mysqlDatabase;
  private final AtomicBoolean mysqlReady = new AtomicBoolean(false);

  public DatabaseSchemaInitializer(
      JdbcTemplate jdbcTemplate,
      @Value("${medibridge.mysql.host:}") String mysqlHost,
      @Value("${medibridge.mysql.database:medibridge_ai}") String mysqlDatabase) {
    this.jdbcTemplate = jdbcTemplate;
    this.mysqlHost = mysqlHost == null ? "" : mysqlHost.trim();
    this.mysqlDatabase = mysqlDatabase == null ? "medibridge_ai" : mysqlDatabase.trim();
  }

  public boolean isMysqlReady() {
    return mysqlReady.get();
  }

  @Override
  public void run(String... args) {
    if (mysqlHost.isEmpty() || mysqlDatabase.isEmpty()) {
      mysqlReady.set(false);
      return;
    }

    List<String> statements = List.of(
        """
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
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS habit_logs (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          profile_key VARCHAR(64) NOT NULL,
          log_date VARCHAR(10) NOT NULL,
          habit_id VARCHAR(40) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE KEY uniq_profile_date_habit (profile_key, log_date, habit_id)
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS claim_reviews (
          id VARCHAR(64) PRIMARY KEY,
          profile_key VARCHAR(64) NOT NULL,
          source_platform VARCHAR(80) NULL,
          claim_submitted TEXT NOT NULL,
          verdict VARCHAR(80) NOT NULL,
          analysis_json JSON NOT NULL,
          reported_reason VARCHAR(255) NULL,
          reported_at VARCHAR(40) NULL,
          created_at VARCHAR(40) NOT NULL
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS cycle_entries (
          id VARCHAR(64) PRIMARY KEY,
          profile_key VARCHAR(64) NOT NULL,
          entry_date VARCHAR(10) NOT NULL,
          is_period_day BOOLEAN NOT NULL DEFAULT FALSE,
          flow_level VARCHAR(20) NULL,
          symptoms_json JSON NOT NULL,
          notes TEXT NOT NULL,
          UNIQUE KEY uniq_profile_cycle_date (profile_key, entry_date)
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS learning_items (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          profile_key VARCHAR(64) NOT NULL,
          item_type ENUM('flashcard', 'article') NOT NULL,
          item_id VARCHAR(64) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE KEY uniq_profile_learning (profile_key, item_type, item_id)
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS quiz_attempts (
          id VARCHAR(64) PRIMARY KEY,
          profile_key VARCHAR(64) NOT NULL,
          category_id VARCHAR(64) NOT NULL,
          category_title VARCHAR(120) NOT NULL,
          score INT NOT NULL,
          total INT NOT NULL,
          completed_at VARCHAR(40) NOT NULL
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS activity_logs (
          id VARCHAR(64) PRIMARY KEY,
          profile_key VARCHAR(64) NOT NULL,
          activity_type VARCHAR(32) NOT NULL,
          title VARCHAR(180) NOT NULL,
          detail VARCHAR(255) NOT NULL,
          dedupe_key VARCHAR(160) NULL,
          created_at VARCHAR(40) NOT NULL
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS sleep_logs (
          id VARCHAR(64) PRIMARY KEY,
          profile_key VARCHAR(64) NOT NULL,
          log_date VARCHAR(10) NOT NULL,
          bedtime VARCHAR(10) NOT NULL,
          wake_time VARCHAR(10) NOT NULL,
          hours_slept DECIMAL(4,2) NOT NULL,
          quality VARCHAR(20) NOT NULL,
          UNIQUE KEY uniq_profile_sleep_date (profile_key, log_date)
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS heart_rate_logs (
          id VARCHAR(64) PRIMARY KEY,
          profile_key VARCHAR(64) NOT NULL,
          bpm INT NOT NULL,
          context_note VARCHAR(120) NOT NULL,
          recorded_at VARCHAR(40) NOT NULL
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS hydration_logs (
          profile_key VARCHAR(64) NOT NULL,
          log_date VARCHAR(10) NOT NULL,
          glasses INT NOT NULL DEFAULT 0,
          PRIMARY KEY (profile_key, log_date)
        )
        """
    );

    try {
      for (String sql : statements) {
        jdbcTemplate.execute(sql);
      }
      List<String> migrations = List.of(
          "ALTER TABLE user_preferences ADD COLUMN gender VARCHAR(20) NOT NULL DEFAULT 'female'",
          "ALTER TABLE user_preferences ADD COLUMN is_signed_in BOOLEAN NOT NULL DEFAULT FALSE"
      );
      for (String alterSql : migrations) {
        try {
          jdbcTemplate.execute(alterSql);
        } catch (Exception ignoreExistingColumn) {
          // Column already exists on fresh schemas
        }
      }
      jdbcTemplate.update(
          "INSERT IGNORE INTO user_preferences (profile_key, display_name, gender, is_signed_in, theme) VALUES (?, '', 'female', FALSE, 'light')",
          "default"
      );
      mysqlReady.set(true);
      log.info("MediBridge Spring Boot connected to MySQL database \"{}\"", mysqlDatabase);
    } catch (Exception ex) {
      mysqlReady.set(false);
      log.warn("MySQL unavailable ({}). Using browser local storage.", ex.getMessage());
    }
  }
}
