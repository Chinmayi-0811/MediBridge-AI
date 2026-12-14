package com.medibridge.config;

import java.util.concurrent.atomic.AtomicLong;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class GeminiConfig {

  public static final String FREE_GEMINI_MODEL = "gemini-4-hydrogen";
  public static final String QUOTA_EXHAUSTED_MESSAGE =
      "The free AI usage limit has been reached. MediBridge AI will resume when free access becomes available. No payment is required.";
  public static final String API_NOT_CONFIGURED_MESSAGE =
      "The AI service is not configured yet. Please set GEMINI_API_KEY in the server environment to enable live AI education features.";

  private final String apiKey;
  private final AtomicLong quotaBlockedUntilMs = new AtomicLong(0L);

  public GeminiConfig(@Value("${medibridge.gemini.api-key:}") String apiKey) {
    this.apiKey = apiKey == null ? "" : apiKey.trim();
  }

  public boolean isApiConfigured() {
    return !apiKey.isEmpty() && !"MY_GEMINI_API_KEY".equals(apiKey);
  }

  public String getApiKey() {
    if (!isApiConfigured()) {
      throw new ApiServiceException("API_NOT_CONFIGURED", API_NOT_CONFIGURED_MESSAGE, 503);
    }
    return apiKey;
  }

  public boolean isQuotaBlocked() {
    return System.currentTimeMillis() < quotaBlockedUntilMs.get();
  }

  public void markQuotaExhausted() {
    quotaBlockedUntilMs.set(System.currentTimeMillis() + 5L * 60L * 1000L);
  }

  public static class ApiServiceException extends RuntimeException {
    private final String code;
    private final int statusCode;

    public ApiServiceException(String code, String message, int statusCode) {
      super(message);
      this.code = code;
      this.statusCode = statusCode;
    }

    public String getCode() {
      return code;
    }

    public int getStatusCode() {
      return statusCode;
    }
  }
}
