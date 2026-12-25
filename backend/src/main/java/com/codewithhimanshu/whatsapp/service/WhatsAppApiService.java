package com.codewithhimanshu.whatsapp.service;

import com.codewithhimanshu.whatsapp.entity.WhatsAppMessage;
import com.codewithhimanshu.whatsapp.repository.WhatsAppMessageRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Real WhatsApp sending via Meta Cloud API (WhatsApp Business API).
 *
 * Required application.properties:
 *   whatsapp.api.token=YOUR_PERMANENT_ACCESS_TOKEN
 *   whatsapp.api.phone-number-id=YOUR_PHONE_NUMBER_ID
 *   whatsapp.api.version=v19.0
 *
 * Get these from: https://developers.facebook.com/apps → WhatsApp → API Setup
 */
@Service
public class WhatsAppApiService {

    @Value("${whatsapp.api.token:}")
    private String apiToken;

    @Value("${whatsapp.api.phone-number-id:}")
    private String phoneNumberId;

    @Value("${whatsapp.api.version:v19.0}")
    private String apiVersion;

    @Autowired
    private WhatsAppMessageRepository messageRepository;

    @Autowired
    private AppUserServiceImpl appUserService;

    private static final String META_API_URL = "https://graph.facebook.com";

    /**
     * Send a free-form text message to a single WhatsApp number.
     * NOTE: WhatsApp only allows free-form messages within 24-hour customer service windows.
     * For outbound proactive messages, use sendTemplateMessage().
     */
    public Map<String, Object> sendMessage(String toNumber, String messageText, String groupId) {
        Map<String, Object> result = new HashMap<>();

        if (apiToken == null || apiToken.isBlank()) {
            result.put("success", false);
            result.put("error", "whatsapp.api.token not configured in application.properties");
            return result;
        }

        String url = META_API_URL + "/" + apiVersion + "/" + phoneNumberId + "/messages";

        Map<String, Object> payload = new HashMap<>();
        payload.put("messaging_product", "whatsapp");
        payload.put("recipient_type", "individual");
        payload.put("to", normalizeNumber(toNumber));
        payload.put("type", "text");
        payload.put("text", Map.of("preview_url", false, "body", messageText));

        try {
            RestTemplate rt = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiToken);

            ResponseEntity<Map> response = rt.exchange(url, HttpMethod.POST,
                    new HttpEntity<>(payload, headers), Map.class);

            Map<String, Object> body = response.getBody();
            result.put("success", true);
            result.put("data", body);

            // Persist outbound message to DB
            persistOutbound(groupId, toNumber, messageText, "sent");

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
            persistOutbound(groupId, toNumber, messageText, "failed");
            return result;
        }
    }

    /**
     * Send approved WhatsApp Template message (for proactive outbound messaging).
     * Templates must be approved in Meta Business Manager first.
     */
    public Map<String, Object> sendTemplateMessage(String toNumber, String templateName,
            String languageCode, String groupId) {
        Map<String, Object> result = new HashMap<>();

        if (apiToken == null || apiToken.isBlank()) {
            result.put("success", false);
            result.put("error", "whatsapp.api.token not configured");
            return result;
        }

        String url = META_API_URL + "/" + apiVersion + "/" + phoneNumberId + "/messages";

        Map<String, Object> payload = new HashMap<>();
        payload.put("messaging_product", "whatsapp");
        payload.put("to", normalizeNumber(toNumber));
        payload.put("type", "template");
        payload.put("template", Map.of(
                "name", templateName,
                "language", Map.of("code", languageCode != null ? languageCode : "en_US")));

        try {
            RestTemplate rt = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiToken);

            ResponseEntity<Map> response = rt.exchange(url, HttpMethod.POST,
                    new HttpEntity<>(payload, headers), Map.class);

            result.put("success", true);
            result.put("data", response.getBody());
            persistOutbound(groupId, toNumber, "[Template: " + templateName + "]", "sent");
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }

    /**
     * Broadcast a message to all members of a group by sending individually.
     * WhatsApp does not support true group broadcast via API — we send to each wa_number stored.
     */
    public Map<String, Object> broadcastToGroup(String groupId, String waNumber, String messageText) {
        // For broadcast, send to the wa_number representing the group/contact
        return sendMessage(waNumber, messageText, groupId);
    }

    /**
     * Retrieve conversation messages for a group (from local DB).
     * WhatsApp Business API pushes incoming messages via Webhook — those get saved by the webhook handler.
     */
    public List<WhatsAppMessage> getMessagesByGroupId(String groupId) {
        return messageRepository.findByGroupId(groupId);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private void persistOutbound(String groupId, String toNumber, String text, String deliveryStatus) {
        try {
            WhatsAppMessage msg = new WhatsAppMessage();
            msg.setGroup_id(groupId);
            msg.setSender_name("Me");
            msg.setMessage_text(text);
            msg.setMessage_category("Outbound");
            msg.setMessage_date(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            msg.setResponse_status(deliveryStatus);

            Long accountId = appUserService.getLoggedInUserAccountId();
            if (accountId != null) msg.setAccountId(accountId);

            messageRepository.save(msg);
        } catch (Exception ignored) {
            // non-critical — don't fail the send if DB write fails
        }
    }

    private String normalizeNumber(String number) {
        // Remove spaces, dashes; ensure starts with country code (no +)
        if (number == null) return "";
        return number.replaceAll("[\\s\\-()]", "")
                .replaceFirst("^\\+", "");
    }
}
