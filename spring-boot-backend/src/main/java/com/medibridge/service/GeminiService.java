package com.medibridge.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.medibridge.config.GeminiConfig;
import com.medibridge.config.GeminiConfig.ApiServiceException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Service
public class GeminiService {

  private final GeminiConfig config;
  private final ObjectMapper objectMapper;
  private final RestClient restClient;

  public GeminiService(GeminiConfig config, ObjectMapper objectMapper) {
    this.config = config;
    this.objectMapper = objectMapper;
    this.restClient = RestClient.builder()
        .baseUrl("https://generativelanguage.googleapis.com")
        .build();
  }

  private void assertQuotaAvailable() {
    if (config.isQuotaBlocked()) {
      throw new ApiServiceException("QUOTA_EXHAUSTED", GeminiConfig.QUOTA_EXHAUSTED_MESSAGE, 429);
    }
  }

  private ObjectNode generateStructuredJson(
      String systemInstruction, String prompt, ObjectNode responseSchema) {
    assertQuotaAvailable();
    String apiKey = config.getApiKey();

    ObjectNode requestBody = objectMapper.createObjectNode();

    ObjectNode sysNode = requestBody.putObject("systemInstruction");
    sysNode.putArray("parts").addObject().put("text", systemInstruction);

    ArrayNode contents = requestBody.putArray("contents");
    ObjectNode contentItem = contents.addObject();
    contentItem.put("role", "user");
    contentItem.putArray("parts").addObject().put("text", prompt);

    ObjectNode genConfig = requestBody.putObject("generationConfig");
    genConfig.put("responseMimeType", "application/json");
    genConfig.set("responseSchema", responseSchema);

    try {
      String raw = restClient.post()
          .uri("/v1beta/models/" + GeminiConfig.FREE_GEMINI_MODEL + ":generateContent")
          .header("x-goog-api-key", apiKey)
          .header("User-Agent", "aistudio-build")
          .contentType(MediaType.APPLICATION_JSON)
          .body(requestBody)
          .retrieve()
          .body(String.class);

      JsonNode root = objectMapper.readTree(raw);
      String text = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("");
      if (text.isBlank()) {
        throw new ApiServiceException("INVALID_RESPONSE", "AI returned an empty response.", 502);
      }
      JsonNode parsed = objectMapper.readTree(text.trim());
      if (!(parsed instanceof ObjectNode obj)) {
        throw new ApiServiceException("INVALID_RESPONSE", "Unexpected AI response format.", 502);
      }
      return obj;
    } catch (ApiServiceException ex) {
      throw ex;
    } catch (RestClientResponseException ex) {
      int status = ex.getStatusCode().value();
      String bodyLower = ex.getResponseBodyAsString().toLowerCase();
      if (status == 429 || bodyLower.contains("resource_exhausted") || bodyLower.contains("quota")) {
        config.markQuotaExhausted();
        throw new ApiServiceException("QUOTA_EXHAUSTED", GeminiConfig.QUOTA_EXHAUSTED_MESSAGE, 429);
      }
      if (status == 401 || status == 403 || bodyLower.contains("api_key_invalid")) {
        throw new ApiServiceException(
            "API_NOT_CONFIGURED",
            "The configured Gemini API key could not be verified. Check server environment configuration.",
            503);
      }
      if (status == 404 || bodyLower.contains("not_found")) {
        throw new ApiServiceException(
            "MODEL_UNAVAILABLE",
            "The free-tier model (" + GeminiConfig.FREE_GEMINI_MODEL + ") is currently unavailable. MediBridge AI will not switch to a paid model.",
            503);
      }
      throw new ApiServiceException("UPSTREAM_ERROR", "The AI assistant encountered an error. Please try again.", 502);
    } catch (Exception ex) {
      throw new ApiServiceException("NETWORK_ERROR", "Could not reach the AI service. Please check your connection.", 503);
    }
  }

  private ObjectNode strProp(String description) {
    ObjectNode node = objectMapper.createObjectNode();
    node.put("type", "STRING");
    if (description != null) node.put("description", description);
    return node;
  }

  private ObjectNode arrProp(String description) {
    ObjectNode node = objectMapper.createObjectNode();
    node.put("type", "ARRAY");
    node.putObject("items").put("type", "STRING");
    if (description != null) node.put("description", description);
    return node;
  }

  public ObjectNode runHealthAssistant(List<Map<String, String>> history, String userMessage) {
    StringBuilder transcript = new StringBuilder();
    for (Map<String, String> turn : history) {
      String role = "assistant".equals(turn.get("role")) ? "Assistant" : "User";
      String content = turn.getOrDefault("content", "");
      if (!content.isBlank()) {
        transcript.append(role).append(": ").append(content).append("\n\n");
      }
    }
    String prompt = transcript.length() > 0
        ? "Conversation history:\n" + transcript + "Latest user question:\n" + userMessage
        : userMessage;

    ObjectNode schema = objectMapper.createObjectNode();
    schema.put("type", "OBJECT");
    ObjectNode props = schema.putObject("properties");
    props.set("answer", strProp("Clear, plain-language educational answer."));
    props.set("keyPoints", arrProp("3 to 5 concise takeaways."));
    props.set("followUpQuestions", arrProp("2 to 4 follow-up educational questions."));
    props.set("doctorQuestions", arrProp("2 to 3 questions for a healthcare professional."));
    props.set("emergencyNotice", strProp("Urgent warning if emergency red flags mentioned; else empty string."));
    ArrayNode req = schema.putArray("required");
    req.add("answer").add("keyPoints").add("followUpQuestions").add("doctorQuestions").add("emergencyNotice");

    ObjectNode result = generateStructuredJson(
        "You are MediBridge AI, a calm, trustworthy healthcare education assistant. NEVER diagnose diseases, prescribe medications, or invent citations. If red-flag symptoms (chest pain, trouble breathing, sudden weakness, severe bleeding, suicidal thoughts, loss of consciousness) are described, populate emergencyNotice; otherwise set emergencyNotice to empty string.",
        prompt,
        schema);

    if (result.path("emergencyNotice").asText("").isBlank()) {
      result.putNull("emergencyNotice");
    }
    return result;
  }

  public ObjectNode runClaimAnalysis(String claim, String sourcePlatform) {
    String prompt = (sourcePlatform != null && !sourcePlatform.isBlank())
        ? "Source shared by user: " + sourcePlatform + "\nClaim to evaluate:\n\"" + claim + "\""
        : "Claim to evaluate:\n\"" + claim + "\"";

    ObjectNode schema = objectMapper.createObjectNode();
    schema.put("type", "OBJECT");
    ObjectNode props = schema.putObject("properties");
    props.set("claimSubmitted", strProp(null));
    ObjectNode verdict = props.putObject("verdict");
    verdict.put("type", "STRING");
    verdict.putArray("enum")
        .add("Generally supported")
        .add("Misleading")
        .add("Unsupported")
        .add("Contradicted by established evidence")
        .add("Uncertain or insufficient evidence");
    props.set("confidenceAndLimitations", strProp(null));
    props.set("whatItGetsRight", strProp(null));
    props.set("whatIsMisleadingOrIncorrect", strProp(null));
    props.set("simpleExplanation", strProp(null));
    props.set("scientificContext", strProp(null));
    props.set("evidenceNeeded", strProp(null));
    props.set("potentialRedFlags", arrProp(null));
    props.set("saferNextSteps", arrProp(null));
    props.set("doctorQuestions", arrProp(null));
    props.set("sourcesNote", strProp(null));
    schema.putArray("required")
        .add("claimSubmitted").add("verdict").add("confidenceAndLimitations")
        .add("whatItGetsRight").add("whatIsMisleadingOrIncorrect").add("simpleExplanation")
        .add("scientificContext").add("evidenceNeeded").add("potentialRedFlags")
        .add("saferNextSteps").add("doctorQuestions").add("sourcesNote");

    ObjectNode result = generateStructuredJson(
        "You are an evidence-literate health claim educator for MediBridge AI. Analyze the claim in depth, choose one verdict from the enum, never invent studies or URLs, explain clearly in sourcesNote that live external database retrieval is not connected, and never diagnose or prescribe.",
        prompt,
        schema);
    result.put("claimSubmitted", claim);
    return result;
  }

  public ObjectNode runNutritionGuidance(Map<String, String> prefs) {
    List<String> lines = new ArrayList<>();
    String detail = "detailed".equals(prefs.get("detailLevel")) ? "detailed" : "simple and concise";
    lines.add("Create personalized educational nutrition and healthy habit guidance (" + detail + " level).");
    prefs.forEach((k, v) -> {
      if (!"detailLevel".equals(k) && v != null && !v.isBlank()) {
        lines.add(k + ": " + v);
      }
    });

    ObjectNode schema = objectMapper.createObjectNode();
    schema.put("type", "OBJECT");
    ObjectNode props = schema.putObject("properties");
    props.set("summary", strProp(null));
    ObjectNode mealIdeas = props.putObject("mealIdeas");
    mealIdeas.put("type", "OBJECT");
    ObjectNode mealProps = mealIdeas.putObject("properties");
    mealProps.set("breakfast", arrProp(null));
    mealProps.set("lunch", arrProp(null));
    mealProps.set("dinner", arrProp(null));
    mealProps.set("snacks", arrProp(null));
    mealIdeas.putArray("required").add("breakfast").add("lunch").add("dinner").add("snacks");
    props.set("indianCombinations", arrProp(null));
    props.set("hydrationTips", arrProp(null));
    props.set("habitRecommendations", arrProp(null));
    props.set("weeklyInspiration", arrProp(null));
    props.set("professionalGuidanceNotice", strProp(null));
    schema.putArray("required")
        .add("summary").add("mealIdeas").add("indianCombinations")
        .add("hydrationTips").add("habitRecommendations").add("weeklyInspiration")
        .add("professionalGuidanceNotice");

    return generateStructuredJson(
        "You are a practical nutrition educator for MediBridge AI. Tailor suggestions directly to the user preferences (including affordable Indian home meals when requested). Never recommend extreme diets, weight-loss guarantees, or supplements as treatment.",
        String.join("\n", lines),
        schema);
  }

  public ObjectNode runWomensWellnessQA(String topic, String question) {
    ObjectNode schema = objectMapper.createObjectNode();
    schema.put("type", "OBJECT");
    ObjectNode props = schema.putObject("properties");
    props.set("topic", strProp(null));
    props.set("explanation", strProp(null));
    props.set("keyTakeaways", arrProp(null));
    props.set("whenToSeekCare", arrProp(null));
    props.set("doctorQuestions", arrProp(null));
    props.set("disclaimer", strProp(null));
    schema.putArray("required")
        .add("topic").add("explanation").add("keyTakeaways")
        .add("whenToSeekCare").add("doctorQuestions").add("disclaimer");

    return generateStructuredJson(
        "You are a respectful, supportive women's health educator for MediBridge AI. Provide clear, stigma-free educational information. NEVER diagnose PCOS, infertility, or any medical condition, and always include whenToSeekCare.",
        "Topic context: " + topic + "\nUser question: " + question,
        schema);
  }

  public ObjectNode runMedicalReportAnalysis(String extractedText) {
    String bounded = extractedText.length() > 18000 ? extractedText.substring(0, 18000) : extractedText;

    ObjectNode schema = objectMapper.createObjectNode();
    schema.put("type", "OBJECT");
    ObjectNode props = schema.putObject("properties");
    props.set("summary", strProp(null));

    ObjectNode terms = props.putObject("medicalTerms");
    terms.put("type", "ARRAY");
    ObjectNode termObj = terms.putObject("items");
    termObj.put("type", "OBJECT");
    ObjectNode termProps = termObj.putObject("properties");
    termProps.set("term", strProp(null));
    termProps.set("plainExplanation", strProp(null));
    termObj.putArray("required").add("term").add("plainExplanation");

    props.set("referenceRangeEducation", strProp(null));

    ObjectNode highlighted = props.putObject("highlightedValuesFromReport");
    highlighted.put("type", "ARRAY");
    ObjectNode hObj = highlighted.putObject("items");
    hObj.put("type", "OBJECT");
    ObjectNode hProps = hObj.putObject("properties");
    hProps.set("label", strProp(null));
    hProps.set("reportedValue", strProp(null));
    hProps.set("reportFlag", strProp(null));
    hProps.set("educationalNote", strProp(null));
    hObj.putArray("required").add("label").add("reportedValue").add("reportFlag").add("educationalNote");

    props.set("contextNote", strProp(null));
    props.set("doctorQuestions", arrProp(null));
    schema.putArray("required")
        .add("summary").add("medicalTerms").add("referenceRangeEducation")
        .add("highlightedValuesFromReport").add("contextNote").add("doctorQuestions");

    return generateStructuredJson(
        "You are a careful medical terminology educator for MediBridge AI. NEVER diagnose, NEVER prescribe or advise stopping medication, NEVER declare a report normal or abnormal overall. Only list values in highlightedValuesFromReport if explicitly marked high/low/flagged in the text itself.",
        "Extracted text from an uploaded medical/lab report PDF:\n\n---\n" + bounded + "\n---",
        schema);
  }
}
