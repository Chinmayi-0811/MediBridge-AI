package com.medibridge.controller;

import com.fasterxml.jackson.databind.node.ObjectNode;
import com.medibridge.config.DatabaseSchemaInitializer;
import com.medibridge.config.GeminiConfig;
import com.medibridge.config.GeminiConfig.ApiServiceException;
import com.medibridge.service.GeminiService;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
public class AiApiController {

  private static final long MAX_PDF_BYTES = 8L * 1024L * 1024L;

  private final GeminiConfig geminiConfig;
  private final GeminiService geminiService;
  private final DatabaseSchemaInitializer dbInitializer;

  public AiApiController(
      GeminiConfig geminiConfig,
      GeminiService geminiService,
      DatabaseSchemaInitializer dbInitializer) {
    this.geminiConfig = geminiConfig;
    this.geminiService = geminiService;
    this.dbInitializer = dbInitializer;
  }

  @GetMapping("/health")
  public Map<String, Object> health() {
    Map<String, Object> res = new HashMap<>();
    res.put("ok", true);
    res.put("aiConfigured", geminiConfig.isApiConfigured());
    res.put("quotaExhausted", geminiConfig.isQuotaBlocked());
    res.put("quotaMessage", geminiConfig.isQuotaBlocked() ? GeminiConfig.QUOTA_EXHAUSTED_MESSAGE : null);
    res.put("model", GeminiConfig.FREE_GEMINI_MODEL);
    res.put("mysqlConnected", dbInitializer.isMysqlReady());
    return res;
  }

  @PostMapping("/ai/assistant")
  public ResponseEntity<Map<String, Object>> assistant(@RequestBody Map<String, Object> body) {
    String message = body.get("message") instanceof String s ? s.trim() : "";
    if (message.length() < 2) {
      return error(400, "VALIDATION_ERROR", "Please enter a health or wellness question.");
    }
    if (message.length() > 2000) {
      return error(400, "VALIDATION_ERROR", "Question is too long. Please keep it under 2,000 characters.");
    }

    List<Map<String, String>> sanitizedHistory = new ArrayList<>();
    Object rawHistory = body.get("history");
    if (rawHistory instanceof List<?> list) {
      int start = Math.max(0, list.size() - 10);
      for (int i = start; i < list.size(); i++) {
        if (list.get(i) instanceof Map<?, ?> item) {
          Object role = item.get("role");
          Object content = item.get("content");
          if (("user".equals(role) || "assistant".equals(role)) && content instanceof String text) {
            String trimmed = text.length() > 2000 ? text.substring(0, 2000) : text;
            sanitizedHistory.add(Map.of("role", String.valueOf(role), "content", trimmed));
          }
        }
      }
    }

    ObjectNode result = geminiService.runHealthAssistant(sanitizedHistory, message);
    return ResponseEntity.ok(Map.of("result", result));
  }

  @PostMapping("/ai/claim-check")
  public ResponseEntity<Map<String, Object>> claimCheck(@RequestBody Map<String, Object> body) {
    String claim = body.get("claim") instanceof String s ? s.trim() : "";
    String sourcePlatform = body.get("sourcePlatform") instanceof String s
        ? s.trim().substring(0, Math.min(80, s.trim().length()))
        : null;

    if (claim.length() < 5) {
      return error(400, "VALIDATION_ERROR", "Please enter a health claim (at least 5 characters) to analyze.");
    }
    if (claim.length() > 2500) {
      return error(400, "VALIDATION_ERROR", "Claim text is too long. Please keep it under 2,500 characters.");
    }

    ObjectNode result = geminiService.runClaimAnalysis(claim, sourcePlatform);
    return ResponseEntity.ok(Map.of("result", result));
  }

  @PostMapping("/ai/nutrition")
  public ResponseEntity<Map<String, Object>> nutrition(@RequestBody Map<String, Object> body) {
    Map<String, String> prefs = new HashMap<>();
    String[] fields = {
        "dietType", "cuisinePreference", "budgetLevel", "foodsEnjoyed",
        "foodsAvoided", "wellnessGoal", "mealType", "cookingTime",
        "dietaryRestrictions", "notes"
    };
    boolean hasAnyInput = false;
    for (String field : fields) {
      if (body.get(field) instanceof String val && !val.trim().isEmpty()) {
        String clean = val.trim();
        prefs.put(field, clean.length() > 600 ? clean.substring(0, 600) : clean);
        hasAnyInput = true;
      }
    }
    prefs.put("detailLevel", "detailed".equals(body.get("detailLevel")) ? "detailed" : "simple");

    if (!hasAnyInput) {
      return error(400, "VALIDATION_ERROR", "Please choose at least one preference or describe what you are looking for.");
    }

    ObjectNode result = geminiService.runNutritionGuidance(prefs);
    return ResponseEntity.ok(Map.of("result", result));
  }

  @PostMapping("/ai/womens-wellness")
  public ResponseEntity<Map<String, Object>> womensWellness(@RequestBody Map<String, Object> body) {
    String topic = body.get("topic") instanceof String s && !s.trim().isEmpty()
        ? s.trim().substring(0, Math.min(120, s.trim().length()))
        : "General Women's Wellness";
    String question = body.get("question") instanceof String s ? s.trim() : "";

    if (question.length() < 3) {
      return error(400, "VALIDATION_ERROR", "Please enter a women's wellness question to explore.");
    }
    if (question.length() > 1500) {
      return error(400, "VALIDATION_ERROR", "Question is too long. Please keep it under 1,500 characters.");
    }

    ObjectNode result = geminiService.runWomensWellnessQA(topic, question);
    return ResponseEntity.ok(Map.of("result", result));
  }

  @PostMapping(value = "/ai/report-companion", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<Map<String, Object>> reportCompanion(@RequestParam("report") MultipartFile file) {
    if (file == null || file.isEmpty()) {
      return error(400, "VALIDATION_ERROR", "Please select a PDF report file to analyze.");
    }
    if (file.getSize() > MAX_PDF_BYTES) {
      return error(400, "FILE_TOO_LARGE", "File exceeds the 8 MB maximum limit. Please upload a smaller PDF.");
    }

    String filename = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
    String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
    if (!filename.endsWith(".pdf")
        || (!"application/pdf".equals(contentType) && !"application/x-pdf".equals(contentType))) {
      return error(400, "INVALID_FILE_TYPE", "Unsupported file type. Only PDF files (.pdf) are accepted.");
    }

    try {
      byte[] bytes = file.getBytes();
      if (bytes.length < 5 || !"%PDF-".equals(new String(bytes, 0, 5, StandardCharsets.US_ASCII))) {
        return error(400, "INVALID_FILE_TYPE", "Invalid PDF file signature. Please upload a valid selectable-text PDF.");
      }

      int pageCount;
      String cleanedText;
      try (PDDocument document = Loader.loadPDF(bytes)) {
        pageCount = document.getNumberOfPages();
        String rawText = new PDFTextStripper().getText(document);
        cleanedText = rawText == null ? "" : rawText.replaceAll("\\s+", " ").trim();
      }

      if (cleanedText.length() < 25) {
        return error(
            422,
            "NO_SELECTABLE_TEXT",
            "No selectable text could be extracted from this PDF. Scanned image-only PDFs are not supported; please upload a digital PDF containing selectable text.");
      }

      // Ephemeral processing only: never saved to disk or MySQL
      ObjectNode result = geminiService.runMedicalReportAnalysis(cleanedText);
      return ResponseEntity.ok(Map.of(
          "result", result,
          "pageCount", pageCount,
          "characterCount", Math.min(cleanedText.length(), 18000)));
    } catch (ApiServiceException ex) {
      throw ex;
    } catch (Exception ex) {
      return error(400, "UPLOAD_ERROR", "Could not read the uploaded PDF file.");
    }
  }

  @ExceptionHandler(ApiServiceException.class)
  public ResponseEntity<Map<String, Object>> handleApiException(ApiServiceException ex) {
    return error(ex.getStatusCode(), ex.getCode(), ex.getMessage());
  }

  @ExceptionHandler(MaxUploadSizeExceededException.class)
  public ResponseEntity<Map<String, Object>> handleMaxSize() {
    return error(400, "FILE_TOO_LARGE", "File exceeds the 8 MB maximum limit. Please upload a smaller PDF.");
  }

  private ResponseEntity<Map<String, Object>> error(int status, String code, String message) {
    return ResponseEntity.status(status).body(Map.of("error", message, "code", code));
  }
}
