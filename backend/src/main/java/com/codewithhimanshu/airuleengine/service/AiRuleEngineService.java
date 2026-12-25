package com.codewithhimanshu.airuleengine.service;

import com.codewithhimanshu.airuleengine.entity.AiRuleExecutionLog;
import com.codewithhimanshu.airuleengine.entity.AiRuleMaster;
import com.codewithhimanshu.airuleengine.entity.AiWorkflowMaster;
import com.codewithhimanshu.airuleengine.entity.AiAgentMaster;
import com.codewithhimanshu.airuleengine.repository.AiRuleExecutionLogRepository;
import com.codewithhimanshu.alerts.service.AlertService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AiRuleEngineService {
    private static final Logger log = LoggerFactory.getLogger(AiRuleEngineService.class);

    @Autowired private AiRuleMasterService ruleMasterService;
    @Autowired private AiWorkflowMasterService workflowService;
    @Autowired private AiAgentMasterService agentService;
    @Autowired private AiExecutionLogService logService;
    @Autowired private AiRuleExecutionLogRepository execLogRepo;

    // ── NEW WIRING ───────────────────────────────────────────────────────────
    @Autowired private AlertService alertService;
    @Autowired(required = false)
    private com.codewithhimanshu.users.service1.AppUserServiceImpl appUserService;
    // ─────────────────────────────────────────────────────────────────────────

    @Value("${GROQ_API_KEY:}")
    private String groqApiKey;

    @Value("${model:llama-3.3-70b-versatile}")
    private String groqModel;

    @Value("${SERP_API_KEY:}")
    private String serpApiKey;

    private static final String SERP_API_URL = "https://serpapi.com/search.json";
    private static final String GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

    /** AI Scoring threshold for high-intent alert (doc: MOD-011 score >= 80) */
    private static final int HIGH_INTENT_THRESHOLD = 80;

    // ── Manual / Scheduler trigger ────────────────────────────────────────────

    public Map<String, Object> runAllActiveRules() {
        List<AiRuleMaster> rules = ruleMasterService.getActive();
        int processed = 0, skipped = 0, failed = 0;
        log.debug("[AIRuleEngine] Running {} active AI rule(s).", rules.size());
        for (AiRuleMaster rule : rules) {
            try {
                String result = processRule(rule);
                log.debug("[AIRuleEngine] Rule [{}] -> {}", rule.getRuleCode(), result);
                if ("SKIPPED".equals(result)) skipped++; else processed++;
            } catch (Exception ex) {
                failed++;
                log.error("[AIRuleEngine] Rule [{}] failed: {}", rule.getRuleCode(), ex.getMessage());
            }
        }
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalRules", rules.size());
        summary.put("processed", processed);
        summary.put("skipped", skipped);
        summary.put("failed", failed);
        return summary;
    }

    private String processRule(AiRuleMaster rule) {
        if (rule.getWorkflowId() == null) return "SKIPPED";
        AiWorkflowMaster workflow;
        try {
            workflow = workflowService.getById(rule.getWorkflowId());
        } catch (Exception e) {
            return "SKIPPED";
        }
        if (!"Y".equals(workflow.getIsActive())) return "SKIPPED";

        AiRuleExecutionLog execLog = logService.startExecution(
            rule.getId(), rule.getEntityType(), null, workflow.getId());
        try {
            int steps = executeWorkflow(workflow, execLog.getId(), rule.getEntityType(), rule);
            logService.markSuccess(execLog.getId(),
                "Workflow [" + workflow.getWorkflowName() + "] completed. Steps: " + steps, steps);
            return "SUCCESS";
        } catch (Exception ex) {
            logService.markFailed(execLog.getId(), ex.getMessage());
            return "FAILED";
        }
    }

    private int executeWorkflow(AiWorkflowMaster workflow, Long execLogId,
                                String entityType, AiRuleMaster rule) {
        String stepsJson = workflow.getWorkflowStepsJson();
        if (stepsJson == null || stepsJson.isBlank()) return 0;

        String[] stepBlocks = stepsJson.split("\\},\\s*\\{");
        int count = 0;
        String previousOutput = "";

        for (int i = 0; i < stepBlocks.length; i++) {
            String block = stepBlocks[i].replaceAll("[\\[\\]{}]", "").trim();
            int seq = extractInt(block, "seq");
            String stepType  = extractStr(block, "step_type");
            String agentCode = extractStr(block, "agent_code");
            String actionCode= extractStr(block, "action_code");

            String stepOutput;
            String status;
            Long agentId = null;
            try {
                if ("agent".equalsIgnoreCase(stepType)) {
                    stepOutput = runAgentStep(agentCode, entityType, previousOutput);
                    try { agentId = agentService.getByCode(agentCode).getId(); } catch (Exception ignored) {}

                    // ── MOD-014: Parse AI score from output and fire alert ──────
                    fireAlertIfScoreThresholdMet(stepOutput, rule, agentCode);
                    // ────────────────────────────────────────────────────────────

                } else if ("action".equalsIgnoreCase(stepType)) {
                    stepOutput = runActionStep(actionCode, entityType, previousOutput, rule);
                } else {
                    stepOutput = "Step type [" + stepType + "] — no-op";
                }
                status = "SUCCESS";
                count++;
            } catch (Exception ex) {
                stepOutput = "ERROR: " + ex.getMessage();
                status = "FAILED";
            }

            logService.logStep(execLogId, seq > 0 ? seq : (i + 1),
                stepType != null ? stepType.toUpperCase() : "UNKNOWN",
                agentId, "entity=" + entityType, stepOutput, status);

            previousOutput = stepOutput;
            if ("FAILED".equals(status)) break;
        }
        return count;
    }

    // ── MOD-014: Alert trigger logic ─────────────────────────────────────────

    /**
     * Parses the AI output for a numeric score.
     * If score >= HIGH_INTENT_THRESHOLD → fires high-intent alert.
     * If output signals inactivity/drop → fires inactivity alert.
     *
     * The rule entity carries contactId/leadId context via conditionJson or entityType.
     * Extend to parse entityId from conditionJson if needed.
     */
    private void fireAlertIfScoreThresholdMet(String agentOutput, AiRuleMaster rule, String agentCode) {
        if (agentOutput == null || agentOutput.isBlank()) return;

        try {
            // Try to extract a numeric score from the AI output
            Integer score = parseScoreFromOutput(agentOutput);

            if (score != null) {
                // contactId / leadId — pulled from rule's conditionJson in future;
                // for now pass null so AlertService deduplication still works per account
                Integer contactId = extractIntFromJson(rule.getConditionJson(), "contactId");
                Integer leadId    = extractIntFromJson(rule.getConditionJson(), "leadId");

                if (score >= HIGH_INTENT_THRESHOLD) {
                    log.debug("[AIRuleEngine] Score {} >= {} - firing HIGH_INTENT alert",
                        score, HIGH_INTENT_THRESHOLD);
                    alertService.triggerHighIntentAlert(contactId, leadId, score);
                }
            }

            // Inactivity / drop detection — look for keywords in AI output
            String lower = agentOutput.toLowerCase();
            if (lower.contains("inactivity") || lower.contains("no engagement")
                    || lower.contains("drop") || lower.contains("disengaged")) {
                Integer contactId = extractIntFromJson(rule.getConditionJson(), "contactId");
                Integer leadId    = extractIntFromJson(rule.getConditionJson(), "leadId");
                log.debug("[AIRuleEngine] Inactivity signal detected - firing INACTIVITY alert");
                alertService.triggerInactivityAlert(contactId, leadId);
            }

        } catch (Exception ex) {
            log.warn("[AIRuleEngine] Alert fire failed (non-fatal): {}", ex.getMessage());
        }
    }

    /** Tries to extract a number like "Score: 85" or "score=92" from AI text */
    private Integer parseScoreFromOutput(String text) {
        java.util.regex.Pattern p = java.util.regex.Pattern
            .compile("(?i)score[:\\s=]+(\\d{1,3})");
        java.util.regex.Matcher m = p.matcher(text);
        if (m.find()) {
            try { return Integer.parseInt(m.group(1)); } catch (Exception ignored) {}
        }
        // Fallback: look for standalone number 0-100
        p = java.util.regex.Pattern.compile("\\b([0-9]{1,3})/100\\b");
        m = p.matcher(text);
        if (m.find()) {
            try { return Integer.parseInt(m.group(1)); } catch (Exception ignored) {}
        }
        return null;
    }

    private Integer extractIntFromJson(String json, String key) {
        if (json == null) return null;
        String search = "\"" + key + "\"";
        int idx = json.indexOf(search);
        if (idx < 0) return null;
        int colon = json.indexOf(":", idx);
        if (colon < 0) return null;
        String rest = json.substring(colon + 1).trim();
        StringBuilder num = new StringBuilder();
        for (char c : rest.toCharArray()) {
            if (Character.isDigit(c)) num.append(c);
            else if (num.length() > 0) break;
        }
        try { return num.length() > 0 ? Integer.parseInt(num.toString()) : null; }
        catch (Exception e) { return null; }
    }

    // ── GROQ AI CALL ──────────────────────────────────────────────────────────

    private String runAgentStep(String agentCode, String entityType, String previousOutput) {
        if (agentCode == null || agentCode.isBlank()) return "No agent code";

        String systemPrompt = "You are a helpful CRM AI assistant.";
        String outputType = "TEXT";
        boolean internetResearchEnabled = false;
        try {
            AiAgentMaster agent = agentService.getByCode(agentCode);
            if (agent.getSystemPrompt() != null && !agent.getSystemPrompt().isBlank())
                systemPrompt = agent.getSystemPrompt();
            if (agent.getOutputType() != null) outputType = agent.getOutputType();
            if ("Y".equals(agent.getAllowInternetResearch())) internetResearchEnabled = true;
        } catch (Exception ignored) {}

        if (internetResearchEnabled) {
            try {
                String searchQuery = agentCode + " " + entityType + " "
                    + (previousOutput != null ? previousOutput.substring(0, Math.min(100, previousOutput.length())) : "");
                String webContext = fetchWebSearchContext(searchQuery);
                if (webContext != null && !webContext.isBlank()) {
                    systemPrompt = systemPrompt + "\n\n[INTERNET RESEARCH CONTEXT]\n"
                        + webContext + "\n[END INTERNET RESEARCH]";
                }
            } catch (Exception ex) {
                log.warn("[AIRuleEngine] Internet research failed: {}", ex.getMessage());
            }
        }

        String activeKey = null;
        String activeModel = (groqModel != null && !groqModel.isBlank()) ? groqModel : "llama-3.3-70b-versatile";
        if (appUserService != null) {
            try {
                com.codewithhimanshu.users.entity1.AppUser user = appUserService.getLoggedInUser();
                if (user != null && user.getAiGroqKey() != null && !user.getAiGroqKey().isBlank()
                        && !user.getAiGroqKey().startsWith("xxxx") && !user.getAiGroqKey().contains("•")) {
                    activeKey = user.getAiGroqKey().trim();
                    if (user.getAiGroqModel() != null && !user.getAiGroqModel().isBlank()) {
                        activeModel = user.getAiGroqModel().trim();
                    }
                }
            } catch (Exception ignored) {
            }
        }
        if (activeKey == null || activeKey.isBlank()) {
            activeKey = groqApiKey;
        }

        if (activeKey == null || activeKey.isBlank()) {
            return "Agent [" + agentCode + "] placeholder — Groq API key not configured. Please set your key in System Settings → AI Configuration.";
        }

        String userMessage = buildUserMessage(agentCode, entityType, previousOutput, outputType);
        try {
            return callGroqApi(systemPrompt, userMessage, activeKey, activeModel);
        } catch (Exception ex) {
            throw new RuntimeException("GROQ call failed: " + ex.getMessage());
        }
    }

    /**
     * FIX: runActionStep now handles FIRE_ALERT and SEND_REPLY_ALERT action codes
     * so that workflow designers can explicitly trigger alerts from action steps.
     */
    private String runActionStep(String actionCode, String entityType,
                                  String previousOutput, AiRuleMaster rule) {
        if (actionCode == null) return "No action code";
        switch (actionCode.toUpperCase()) {
            case "SEND_EMAIL":
                log.debug("[AIRuleEngine] Action SEND_EMAIL triggered for {}", entityType);
                return "Email queued. AI content: " + previousOutput.substring(0, Math.min(150, previousOutput.length()));

            case "CREATE_TASK":
                log.debug("[AIRuleEngine] Action CREATE_TASK triggered for {}", entityType);
                return "Task creation queued";

            case "UPDATE_ENTITY_FIELDS":
            case "UPDATE_LEAD_AI_FIELDS":
            case "UPDATE_DEAL_AI_FIELDS":
                return "Entity AI fields updated";

            // ── NEW action codes for MOD-014 alerts ──────────────────────────
            case "FIRE_HIGH_INTENT_ALERT": {
                Integer contactId = extractIntFromJson(rule.getConditionJson(), "contactId");
                Integer leadId    = extractIntFromJson(rule.getConditionJson(), "leadId");
                alertService.triggerHighIntentAlert(contactId, leadId, null);
                return "HIGH_INTENT alert fired";
            }
            case "FIRE_INACTIVITY_ALERT": {
                Integer contactId = extractIntFromJson(rule.getConditionJson(), "contactId");
                Integer leadId    = extractIntFromJson(rule.getConditionJson(), "leadId");
                alertService.triggerInactivityAlert(contactId, leadId);
                return "INACTIVITY alert fired";
            }
            case "FIRE_REPLY_ALERT": {
                Integer contactId = extractIntFromJson(rule.getConditionJson(), "contactId");
                Integer leadId    = extractIntFromJson(rule.getConditionJson(), "leadId");
                alertService.triggerReplyAlert(contactId, leadId, entityType);
                return "REPLY alert fired";
            }
            // ─────────────────────────────────────────────────────────────────

            default:
                return "Action [" + actionCode + "] dispatched";
        }
    }

    // ── Utilities (unchanged from original) ──────────────────────────────────

    private String callGroqApi(String systemPrompt, String userMessage, String apiKey, String modelName) throws Exception {
        URL url = new URL(GROQ_API_URL);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("POST");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("Authorization", "Bearer " + apiKey.trim());
        conn.setDoOutput(true);
        conn.setConnectTimeout(30_000);
        conn.setReadTimeout(60_000);

        String requestBody = "{"
            + "\"model\":" + toJsonString(modelName != null && !modelName.isBlank() ? modelName.trim() : "llama-3.3-70b-versatile") + ","
            + "\"messages\":["
            + "  {\"role\":\"system\",\"content\":" + toJsonString(systemPrompt) + "},"
            + "  {\"role\":\"user\",\"content\":" + toJsonString(userMessage) + "}"
            + "],"
            + "\"max_tokens\":1024,"
            + "\"temperature\":0.7"
            + "}";

        try (OutputStream os = conn.getOutputStream()) {
            os.write(requestBody.getBytes(StandardCharsets.UTF_8));
        }

        int code = conn.getResponseCode();
        BufferedReader reader;
        if (code == 200) {
            reader = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8));
        } else {
            reader = new BufferedReader(new InputStreamReader(conn.getErrorStream(), StandardCharsets.UTF_8));
            StringBuilder err = new StringBuilder();
            String l;
            while ((l = reader.readLine()) != null) err.append(l);
            reader.close();
            throw new RuntimeException("GROQ HTTP " + code + ": " + err);
        }

        StringBuilder resp = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) resp.append(line);
        reader.close();
        return extractTextFromGroqResponse(resp.toString());
    }

    private String extractTextFromGroqResponse(String json) {
        String marker = "\"content\":\"";
        int start = json.indexOf(marker);
        if (start < 0) return "Could not parse GROQ response";
        start += marker.length();
        StringBuilder result = new StringBuilder();
        boolean escaped = false;
        for (int i = start; i < json.length(); i++) {
            char c = json.charAt(i);
            if (escaped) {
                switch (c) {
                    case 'n': result.append('\n'); break;
                    case 't': result.append('\t'); break;
                    case '"': result.append('"');  break;
                    case '\\':result.append('\\'); break;
                    default:  result.append(c);
                }
                escaped = false;
            } else if (c == '\\') {
                escaped = true;
            } else if (c == '"') {
                break;
            } else {
                result.append(c);
            }
        }
        return result.toString();
    }

    private String buildUserMessage(String agentCode, String entityType,
                                    String previousOutput, String outputType) {
        StringBuilder msg = new StringBuilder();
        msg.append("Entity Type: ").append(entityType).append("\n");
        msg.append("Agent: ").append(agentCode).append("\n");
        if (previousOutput != null && !previousOutput.isBlank()) {
            msg.append("\nPrevious step output:\n").append(previousOutput).append("\n");
        }
        if ("JSON".equals(outputType)) {
            msg.append("\nIMPORTANT: Respond ONLY in valid JSON. No markdown, no extra text.");
        }
        msg.append("\nAnalyze and provide your output. If scoring a lead, include 'Score: <number>' in your response.");
        return msg.toString();
    }

    private String fetchWebSearchContext(String query) throws Exception {
        if (serpApiKey == null || serpApiKey.isBlank()) return null;
        String encodedQuery = URLEncoder.encode(query.trim(), StandardCharsets.UTF_8);
        String urlStr = SERP_API_URL + "?engine=google&q=" + encodedQuery + "&num=3&api_key=" + serpApiKey.trim();
        URL url = new URL(urlStr);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");
        conn.setConnectTimeout(10_000);
        conn.setReadTimeout(15_000);
        if (conn.getResponseCode() != 200) return null;
        BufferedReader reader = new BufferedReader(
            new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8));
        StringBuilder json = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) json.append(line);
        reader.close();
        return parseTopSearchResults(json.toString(), 3);
    }

    private String parseTopSearchResults(String json, int maxResults) {
        StringBuilder sb = new StringBuilder();
        int pos = json.indexOf("\"organic_results\"");
        if (pos < 0) return "";
        int count = 0;
        while (count < maxResults) {
            int titleIdx   = json.indexOf("\"title\"",   pos);
            int snippetIdx = json.indexOf("\"snippet\"", pos);
            if (titleIdx < 0 || snippetIdx < 0) break;
            String title   = extractStrFromJson(json, titleIdx);
            String snippet = extractStrFromJson(json, snippetIdx);
            if (title != null && snippet != null) {
                sb.append("• ").append(title).append(": ").append(snippet).append("\n");
                count++;
            }
            pos = Math.max(titleIdx, snippetIdx) + 10;
        }
        return sb.toString().trim();
    }

    private String extractStrFromJson(String json, int keyPos) {
        int colon  = json.indexOf(":", keyPos);
        if (colon < 0) return null;
        int quote1 = json.indexOf("\"", colon + 1);
        if (quote1 < 0) return null;
        StringBuilder val = new StringBuilder();
        boolean escaped = false;
        for (int i = quote1 + 1; i < json.length(); i++) {
            char c = json.charAt(i);
            if (escaped) {
                switch (c) {
                    case 'n': val.append('\n'); break;
                    case 't': val.append('\t'); break;
                    case '"': val.append('"');  break;
                    case '\\':val.append('\\'); break;
                    default:  val.append(c);
                }
                escaped = false;
            } else if (c == '\\') {
                escaped = true;
            } else if (c == '"') {
                break;
            } else {
                val.append(c);
            }
        }
        return val.toString();
    }

    private String toJsonString(String text) {
        if (text == null) return "\"\"";
        return "\"" + text.replace("\\", "\\\\").replace("\"", "\\\"")
            .replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t") + "\"";
    }

    private String extractStr(String json, String key) {
        String search = "\"" + key + "\"";
        int idx = json.indexOf(search);
        if (idx < 0) return null;
        int colon = json.indexOf(":", idx);
        if (colon < 0) return null;
        String rest = json.substring(colon + 1).trim();
        if (rest.startsWith("\"")) {
            int end = rest.indexOf("\"", 1);
            return end > 0 ? rest.substring(1, end) : null;
        }
        return null;
    }

    private int extractInt(String json, String key) {
        String val = extractStr(json, key);
        if (val != null) { try { return Integer.parseInt(val.trim()); } catch (Exception ignored) {} }
        String search = "\"" + key + "\"";
        int idx = json.indexOf(search);
        if (idx < 0) return 0;
        int colon = json.indexOf(":", idx);
        if (colon < 0) return 0;
        String rest = json.substring(colon + 1).trim();
        StringBuilder num = new StringBuilder();
        for (char c : rest.toCharArray()) {
            if (Character.isDigit(c)) num.append(c);
            else if (num.length() > 0) break;
        }
        try { return Integer.parseInt(num.toString()); } catch (Exception e) { return 0; }
    }
}