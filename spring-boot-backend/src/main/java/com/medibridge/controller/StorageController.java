package com.medibridge.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.medibridge.config.DatabaseSchemaInitializer;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/data")
public class StorageController {

  private static final String PROFILE_KEY = "default";
  private static final Set<String> VALID_HABITS = Set.of(
      "sleep", "hydration", "movement", "balanced_meals", "stress", "personal_wellness");

  private final JdbcTemplate jdbcTemplate;
  private final DatabaseSchemaInitializer dbInitializer;
  private final ObjectMapper objectMapper;

  public StorageController(
      JdbcTemplate jdbcTemplate,
      DatabaseSchemaInitializer dbInitializer,
      ObjectMapper objectMapper) {
    this.jdbcTemplate = jdbcTemplate;
    this.dbInitializer = dbInitializer;
    this.objectMapper = objectMapper;
  }

  private ResponseEntity<Map<String, Object>> mysqlUnavailable() {
    return ResponseEntity.status(503).body(Map.of(
        "error", "MySQL is not configured or not connected.",
        "code", "MYSQL_UNAVAILABLE"));
  }

  @GetMapping("/state")
  public ResponseEntity<Map<String, Object>> getState() throws Exception {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();

    List<Map<String, Object>> prefs = jdbcTemplate.queryForList(
        "SELECT display_name, gender, is_signed_in, theme, nutrition_requests_count, assistant_sessions_count, report_reviews_count FROM user_preferences WHERE profile_key = ?",
        PROFILE_KEY);
    Map<String, Object> pref = prefs.isEmpty() ? Map.of() : prefs.get(0);

    Map<String, List<String>> habitsByDate = new LinkedHashMap<>();
    for (Map<String, Object> row : jdbcTemplate.queryForList(
        "SELECT log_date, habit_id FROM habit_logs WHERE profile_key = ? ORDER BY log_date DESC",
        PROFILE_KEY)) {
      habitsByDate
          .computeIfAbsent(String.valueOf(row.get("log_date")), k -> new ArrayList<>())
          .add(String.valueOf(row.get("habit_id")));
    }

    List<Map<String, Object>> claimHistory = new ArrayList<>();
    for (Map<String, Object> row : jdbcTemplate.queryForList(
        "SELECT id, created_at, source_platform, analysis_json, reported_reason, reported_at FROM claim_reviews WHERE profile_key = ? ORDER BY created_at DESC LIMIT 30",
        PROFILE_KEY)) {
      Map<String, Object> item = new LinkedHashMap<>();
      item.put("id", String.valueOf(row.get("id")));
      item.put("createdAt", String.valueOf(row.get("created_at")));
      if (row.get("source_platform") != null) {
        item.put("sourcePlatform", String.valueOf(row.get("source_platform")));
      }
      item.put("analysis", objectMapper.readTree(String.valueOf(row.get("analysis_json"))));
      if (row.get("reported_reason") != null) {
        item.put("reportedMisleading", Map.of(
            "reason", String.valueOf(row.get("reported_reason")),
            "reportedAt", String.valueOf(row.get("reported_at") != null ? row.get("reported_at") : row.get("created_at"))));
      }
      claimHistory.add(item);
    }

    List<Map<String, Object>> cycleEntries = new ArrayList<>();
    for (Map<String, Object> row : jdbcTemplate.queryForList(
        "SELECT id, entry_date, is_period_day, flow_level, symptoms_json, notes FROM cycle_entries WHERE profile_key = ? ORDER BY entry_date ASC",
        PROFILE_KEY)) {
      Map<String, Object> entry = new LinkedHashMap<>();
      entry.put("id", String.valueOf(row.get("id")));
      entry.put("date", String.valueOf(row.get("entry_date")));
      entry.put("isPeriodDay", Boolean.TRUE.equals(row.get("is_period_day")) || Integer.valueOf(1).equals(row.get("is_period_day")));
      if (row.get("flow_level") != null) entry.put("flowLevel", String.valueOf(row.get("flow_level")));
      entry.put("symptoms", objectMapper.readTree(String.valueOf(row.get("symptoms_json"))));
      entry.put("notes", String.valueOf(row.get("notes") == null ? "" : row.get("notes")));
      cycleEntries.add(entry);
    }

    List<String> exploredFlashcards = new ArrayList<>();
    List<String> readArticles = new ArrayList<>();
    for (Map<String, Object> row : jdbcTemplate.queryForList(
        "SELECT item_type, item_id FROM learning_items WHERE profile_key = ?", PROFILE_KEY)) {
      if ("flashcard".equals(row.get("item_type"))) exploredFlashcards.add(String.valueOf(row.get("item_id")));
      if ("article".equals(row.get("item_type"))) readArticles.add(String.valueOf(row.get("item_id")));
    }

    List<Map<String, Object>> quizAttempts = new ArrayList<>();
    for (Map<String, Object> row : jdbcTemplate.queryForList(
        "SELECT id, category_id, category_title, score, total, completed_at FROM quiz_attempts WHERE profile_key = ? ORDER BY completed_at DESC LIMIT 40",
        PROFILE_KEY)) {
      quizAttempts.add(Map.of(
          "id", String.valueOf(row.get("id")),
          "categoryId", String.valueOf(row.get("category_id")),
          "categoryTitle", String.valueOf(row.get("category_title")),
          "score", ((Number) row.get("score")).intValue(),
          "total", ((Number) row.get("total")).intValue(),
          "completedAt", String.valueOf(row.get("completed_at"))));
    }

    List<Map<String, Object>> activities = new ArrayList<>();
    for (Map<String, Object> row : jdbcTemplate.queryForList(
        "SELECT id, activity_type, title, detail, dedupe_key, created_at FROM activity_logs WHERE profile_key = ? ORDER BY created_at DESC LIMIT 60",
        PROFILE_KEY)) {
      Map<String, Object> act = new LinkedHashMap<>();
      act.put("id", String.valueOf(row.get("id")));
      act.put("type", String.valueOf(row.get("activity_type")));
      act.put("title", String.valueOf(row.get("title")));
      act.put("detail", String.valueOf(row.get("detail")));
      if (row.get("dedupe_key") != null) act.put("dedupeKey", String.valueOf(row.get("dedupe_key")));
      act.put("timestamp", String.valueOf(row.get("created_at")));
      activities.add(act);
    }

    List<Map<String, Object>> sleepLogs = new ArrayList<>();
    for (Map<String, Object> row : jdbcTemplate.queryForList(
        "SELECT id, log_date, bedtime, wake_time, hours_slept, quality FROM sleep_logs WHERE profile_key = ? ORDER BY log_date DESC LIMIT 30",
        PROFILE_KEY)) {
      sleepLogs.add(Map.of(
          "id", String.valueOf(row.get("id")),
          "date", String.valueOf(row.get("log_date")),
          "bedtime", String.valueOf(row.get("bedtime")),
          "wakeTime", String.valueOf(row.get("wake_time")),
          "hoursSlept", ((Number) row.get("hours_slept")).doubleValue(),
          "quality", String.valueOf(row.get("quality"))));
    }

    List<Map<String, Object>> heartRateLogs = new ArrayList<>();
    for (Map<String, Object> row : jdbcTemplate.queryForList(
        "SELECT id, bpm, context_note, recorded_at FROM heart_rate_logs WHERE profile_key = ? ORDER BY recorded_at DESC LIMIT 30",
        PROFILE_KEY)) {
      heartRateLogs.add(Map.of(
          "id", String.valueOf(row.get("id")),
          "bpm", ((Number) row.get("bpm")).intValue(),
          "contextNote", String.valueOf(row.get("context_note") == null ? "" : row.get("context_note")),
          "recordedAt", String.valueOf(row.get("recorded_at"))));
    }

    Map<String, Integer> hydrationByDate = new HashMap<>();
    for (Map<String, Object> row : jdbcTemplate.queryForList(
        "SELECT log_date, glasses FROM hydration_logs WHERE profile_key = ?", PROFILE_KEY)) {
      hydrationByDate.put(String.valueOf(row.get("log_date")), ((Number) row.get("glasses")).intValue());
    }

    Map<String, Object> state = new LinkedHashMap<>();
    state.put("displayName", String.valueOf(pref.getOrDefault("display_name", "")));
    String g = String.valueOf(pref.getOrDefault("gender", "female"));
    state.put("gender", ("male".equals(g) || "neutral".equals(g)) ? g : "female");
    Object signedIn = pref.get("is_signed_in");
    state.put("isSignedIn", Boolean.TRUE.equals(signedIn) || Integer.valueOf(1).equals(signedIn));
    state.put("theme", "dark".equals(pref.get("theme")) ? "dark" : "light");
    state.put("nutritionRequestsCount", ((Number) pref.getOrDefault("nutrition_requests_count", 0)).intValue());
    state.put("assistantSessionsCount", ((Number) pref.getOrDefault("assistant_sessions_count", 0)).intValue());
    state.put("reportReviewsCount", ((Number) pref.getOrDefault("report_reviews_count", 0)).intValue());
    state.put("habitsByDate", habitsByDate);
    state.put("claimHistory", claimHistory);
    state.put("cycleEntries", cycleEntries);
    state.put("exploredFlashcards", exploredFlashcards);
    state.put("readArticles", readArticles);
    state.put("quizAttempts", quizAttempts);
    state.put("activities", activities);
    state.put("sleepLogs", sleepLogs);
    state.put("heartRateLogs", heartRateLogs);
    state.put("hydrationByDate", hydrationByDate);
    return ResponseEntity.ok(state);
  }

  @PatchMapping("/preferences")
  public ResponseEntity<Map<String, Object>> updatePreferences(@RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    if (body.get("displayName") instanceof String name) {
      String clean = name.trim();
      jdbcTemplate.update("UPDATE user_preferences SET display_name = ? WHERE profile_key = ?",
          clean.length() > 40 ? clean.substring(0, 40) : clean, PROFILE_KEY);
    }
    if (body.get("gender") instanceof String g && ("female".equals(g) || "male".equals(g) || "neutral".equals(g))) {
      jdbcTemplate.update("UPDATE user_preferences SET gender = ? WHERE profile_key = ?", g, PROFILE_KEY);
    }
    if (body.get("isSignedIn") instanceof Boolean signed) {
      jdbcTemplate.update("UPDATE user_preferences SET is_signed_in = ? WHERE profile_key = ?", signed ? 1 : 0, PROFILE_KEY);
    }
    if ("light".equals(body.get("theme")) || "dark".equals(body.get("theme"))) {
      jdbcTemplate.update("UPDATE user_preferences SET theme = ? WHERE profile_key = ?", String.valueOf(body.get("theme")), PROFILE_KEY);
    }
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/habits/toggle")
  public ResponseEntity<Map<String, Object>> toggleHabit(@RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String date = body.get("date") instanceof String s ? s.trim() : "";
    String habitId = body.get("habitId") instanceof String s ? s.trim() : "";
    if (!date.matches("\\d{4}-\\d{2}-\\d{2}") || !VALID_HABITS.contains(habitId)) {
      return ResponseEntity.badRequest().body(Map.of("error", "Invalid date or habit identifier."));
    }
    int deleted = jdbcTemplate.update(
        "DELETE FROM habit_logs WHERE profile_key = ? AND log_date = ? AND habit_id = ?",
        PROFILE_KEY, date, habitId);
    if (deleted == 0) {
      jdbcTemplate.update(
          "INSERT IGNORE INTO habit_logs (profile_key, log_date, habit_id) VALUES (?, ?, ?)",
          PROFILE_KEY, date, habitId);
    }
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/claims")
  public ResponseEntity<Map<String, Object>> saveClaim(@RequestBody Map<String, Object> body) throws Exception {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String id = body.get("id") instanceof String s ? s : "";
    Object analysisObj = body.get("analysis");
    if (id.isBlank() || !(analysisObj instanceof Map<?, ?> analysis)) {
      return ResponseEntity.badRequest().body(Map.of("error", "Invalid claim payload."));
    }
    String claimSubmitted = String.valueOf(analysis.get("claimSubmitted"));
    String verdict = String.valueOf(analysis.get("verdict"));
    String createdAt = body.get("createdAt") instanceof String s ? s : Instant.now().toString();
    String sourcePlatform = body.get("sourcePlatform") instanceof String s ? s : null;

    jdbcTemplate.update(
        "INSERT INTO claim_reviews (id, profile_key, source_platform, claim_submitted, verdict, analysis_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE analysis_json = VALUES(analysis_json)",
        id, PROFILE_KEY, sourcePlatform, claimSubmitted, verdict, objectMapper.writeValueAsString(analysisObj), createdAt);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PatchMapping("/claims/{id}/report")
  public ResponseEntity<Map<String, Object>> reportClaim(@PathVariable String id, @RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String reason = body.get("reason") instanceof String s ? s.trim() : "";
    if (reason.isEmpty()) return ResponseEntity.badRequest().body(Map.of("error", "Reason is required."));
    jdbcTemplate.update(
        "UPDATE claim_reviews SET reported_reason = ?, reported_at = ? WHERE id = ? AND profile_key = ?",
        reason, Instant.now().toString(), id, PROFILE_KEY);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @DeleteMapping("/claims/{id}")
  public ResponseEntity<Map<String, Object>> deleteClaim(@PathVariable String id) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    jdbcTemplate.update("DELETE FROM claim_reviews WHERE id = ? AND profile_key = ?", id, PROFILE_KEY);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/cycle")
  public ResponseEntity<Map<String, Object>> saveCycle(@RequestBody Map<String, Object> body) throws Exception {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String date = body.get("date") instanceof String s ? s.trim() : "";
    if (!date.matches("\\d{4}-\\d{2}-\\d{2}")) return ResponseEntity.badRequest().body(Map.of("error", "Invalid date."));
    String id = body.get("id") instanceof String s && !s.isBlank() ? s : String.valueOf(System.currentTimeMillis());
    boolean isPeriodDay = Boolean.TRUE.equals(body.get("isPeriodDay"));
    String flowLevel = body.get("flowLevel") instanceof String s ? s : null;
    List<?> symptoms = body.get("symptoms") instanceof List<?> l ? l : List.of();
    String notes = body.get("notes") instanceof String s ? s : "";

    jdbcTemplate.update(
        "INSERT INTO cycle_entries (id, profile_key, entry_date, is_period_day, flow_level, symptoms_json, notes) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE is_period_day = VALUES(is_period_day), flow_level = VALUES(flow_level), symptoms_json = VALUES(symptoms_json), notes = VALUES(notes)",
        id, PROFILE_KEY, date, isPeriodDay ? 1 : 0, flowLevel, objectMapper.writeValueAsString(symptoms), notes);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @DeleteMapping("/cycle/{id}")
  public ResponseEntity<Map<String, Object>> deleteCycle(@PathVariable String id) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    jdbcTemplate.update("DELETE FROM cycle_entries WHERE id = ? AND profile_key = ?", id, PROFILE_KEY);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @DeleteMapping("/cycle")
  public ResponseEntity<Map<String, Object>> clearCycle() {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    jdbcTemplate.update("DELETE FROM cycle_entries WHERE profile_key = ?", PROFILE_KEY);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/learning")
  public ResponseEntity<Map<String, Object>> saveLearning(@RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String type = body.get("itemType") instanceof String s ? s : "";
    String itemId = body.get("itemId") instanceof String s ? s.trim() : "";
    if ((!"flashcard".equals(type) && !"article".equals(type)) || itemId.isEmpty()) {
      return ResponseEntity.badRequest().body(Map.of("error", "Invalid learning item."));
    }
    jdbcTemplate.update(
        "INSERT IGNORE INTO learning_items (profile_key, item_type, item_id) VALUES (?, ?, ?)",
        PROFILE_KEY, type, itemId);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/quizzes")
  public ResponseEntity<Map<String, Object>> saveQuiz(@RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String id = body.get("id") instanceof String s ? s : String.valueOf(System.currentTimeMillis());
    String catId = body.get("categoryId") instanceof String s ? s : "";
    String catTitle = body.get("categoryTitle") instanceof String s ? s : "";
    int score = ((Number) body.get("score")).intValue();
    int total = ((Number) body.get("total")).intValue();
    String completedAt = body.get("completedAt") instanceof String s ? s : Instant.now().toString();
    jdbcTemplate.update(
        "INSERT IGNORE INTO quiz_attempts (id, profile_key, category_id, category_title, score, total, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
        id, PROFILE_KEY, catId, catTitle, score, total, completedAt);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/counters")
  public ResponseEntity<Map<String, Object>> incrementCounter(@RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String field = String.valueOf(body.get("field"));
    switch (field) {
      case "nutrition" -> jdbcTemplate.update("UPDATE user_preferences SET nutrition_requests_count = nutrition_requests_count + 1 WHERE profile_key = ?", PROFILE_KEY);
      case "assistant" -> jdbcTemplate.update("UPDATE user_preferences SET assistant_sessions_count = assistant_sessions_count + 1 WHERE profile_key = ?", PROFILE_KEY);
      case "report" -> jdbcTemplate.update("UPDATE user_preferences SET report_reviews_count = report_reviews_count + 1 WHERE profile_key = ?", PROFILE_KEY);
      default -> {
        return ResponseEntity.badRequest().body(Map.of("error", "Invalid counter field."));
      }
    }
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/activity")
  public ResponseEntity<Map<String, Object>> saveActivity(@RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String id = body.get("id") instanceof String s ? s : String.valueOf(System.currentTimeMillis());
    String type = body.get("type") instanceof String s ? s : "learning";
    String title = body.get("title") instanceof String s ? s : "";
    String detail = body.get("detail") instanceof String s ? s : "";
    String dedupeKey = body.get("dedupeKey") instanceof String s ? s : null;
    String timestamp = body.get("timestamp") instanceof String s ? s : Instant.now().toString();
    if (title.isBlank()) return ResponseEntity.badRequest().body(Map.of("error", "Activity title is required."));
    if (dedupeKey != null) {
      List<Map<String, Object>> existing = jdbcTemplate.queryForList(
          "SELECT id FROM activity_logs WHERE profile_key = ? AND dedupe_key = ?", PROFILE_KEY, dedupeKey);
      if (!existing.isEmpty()) return ResponseEntity.ok(Map.of("ok", true, "deduped", true));
    }
    jdbcTemplate.update(
        "INSERT INTO activity_logs (id, profile_key, activity_type, title, detail, dedupe_key, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
        id, PROFILE_KEY, type, title, detail, dedupeKey, timestamp);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/sleep")
  public ResponseEntity<Map<String, Object>> saveSleep(@RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String date = body.get("date") instanceof String s ? s.trim() : "";
    String bedtime = body.get("bedtime") instanceof String s ? s.trim() : "";
    String wakeTime = body.get("wakeTime") instanceof String s ? s.trim() : "";
    double hours = ((Number) body.get("hoursSlept")).doubleValue();
    String quality = ("Restful".equals(body.get("quality")) || "Light".equals(body.get("quality")))
        ? String.valueOf(body.get("quality")) : "Okay";
    if (!date.matches("\\d{4}-\\d{2}-\\d{2}") || bedtime.isEmpty() || wakeTime.isEmpty() || hours < 0.5 || hours > 24) {
      return ResponseEntity.badRequest().body(Map.of("error", "Invalid sleep log data."));
    }
    String id = body.get("id") instanceof String s && !s.isBlank() ? s : String.valueOf(System.currentTimeMillis());
    jdbcTemplate.update(
        "INSERT INTO sleep_logs (id, profile_key, log_date, bedtime, wake_time, hours_slept, quality) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE bedtime = VALUES(bedtime), wake_time = VALUES(wake_time), hours_slept = VALUES(hours_slept), quality = VALUES(quality)",
        id, PROFILE_KEY, date, bedtime, wakeTime, hours, quality);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/heart-rate")
  public ResponseEntity<Map<String, Object>> saveHeartRate(@RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    int bpm = Math.round(((Number) body.get("bpm")).floatValue());
    if (bpm < 30 || bpm > 220) return ResponseEntity.badRequest().body(Map.of("error", "BPM must be between 30 and 220."));
    String id = body.get("id") instanceof String s && !s.isBlank() ? s : String.valueOf(System.currentTimeMillis());
    String note = body.get("contextNote") instanceof String s ? s.trim() : "";
    String recordedAt = body.get("recordedAt") instanceof String s ? s : Instant.now().toString();
    jdbcTemplate.update(
        "INSERT INTO heart_rate_logs (id, profile_key, bpm, context_note, recorded_at) VALUES (?, ?, ?, ?, ?)",
        id, PROFILE_KEY, bpm, note, recordedAt);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @PostMapping("/hydration")
  public ResponseEntity<Map<String, Object>> saveHydration(@RequestBody Map<String, Object> body) {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    String date = body.get("date") instanceof String s ? s.trim() : "";
    int glasses = Math.round(((Number) body.get("glasses")).floatValue());
    if (!date.matches("\\d{4}-\\d{2}-\\d{2}") || glasses < 0 || glasses > 30) {
      return ResponseEntity.badRequest().body(Map.of("error", "Invalid hydration data."));
    }
    jdbcTemplate.update(
        "INSERT INTO hydration_logs (profile_key, log_date, glasses) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE glasses = VALUES(glasses)",
        PROFILE_KEY, date, glasses);
    return ResponseEntity.ok(Map.of("ok", true));
  }

  @DeleteMapping("/history")
  public ResponseEntity<Map<String, Object>> clearHistory() {
    if (!dbInitializer.isMysqlReady()) return mysqlUnavailable();
    jdbcTemplate.update("DELETE FROM habit_logs WHERE profile_key = ?", PROFILE_KEY);
    jdbcTemplate.update("DELETE FROM claim_reviews WHERE profile_key = ?", PROFILE_KEY);
    jdbcTemplate.update("DELETE FROM cycle_entries WHERE profile_key = ?", PROFILE_KEY);
    jdbcTemplate.update("DELETE FROM learning_items WHERE profile_key = ?", PROFILE_KEY);
    jdbcTemplate.update("DELETE FROM quiz_attempts WHERE profile_key = ?", PROFILE_KEY);
    jdbcTemplate.update("DELETE FROM activity_logs WHERE profile_key = ?", PROFILE_KEY);
    jdbcTemplate.update("DELETE FROM sleep_logs WHERE profile_key = ?", PROFILE_KEY);
    jdbcTemplate.update("DELETE FROM heart_rate_logs WHERE profile_key = ?", PROFILE_KEY);
    jdbcTemplate.update("DELETE FROM hydration_logs WHERE profile_key = ?", PROFILE_KEY);
    jdbcTemplate.update(
        "UPDATE user_preferences SET nutrition_requests_count = 0, assistant_sessions_count = 0, report_reviews_count = 0 WHERE profile_key = ?",
        PROFILE_KEY);
    return ResponseEntity.ok(Map.of("ok", true));
  }
}
