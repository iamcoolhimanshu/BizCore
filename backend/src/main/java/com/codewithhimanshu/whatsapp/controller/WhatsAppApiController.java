package com.codewithhimanshu.whatsapp.controller;

import com.codewithhimanshu.whatsapp.entity.WhatsAppMessage;
import com.codewithhimanshu.whatsapp.repository.WhatsAppMessageRepository;
import com.codewithhimanshu.whatsapp.service.WhatsAppApiService;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/WhatsApp")
@CrossOrigin("*")
public class WhatsAppApiController {

    @Autowired
    private WhatsAppApiService whatsAppApiService;

    @Autowired
    private WhatsAppMessageRepository messageRepository;

    @Autowired
    private AppUserServiceImpl appUserService;

    @Value("${whatsapp.webhook.verify-token:SURE_CRM_WA_VERIFY}")
    private String webhookVerifyToken;

    // ── SEND ─────────────────────────────────────────────────────────────────

    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendMessage(@RequestBody Map<String, Object> payload) {
        String groupId  = objToStr(payload.get("group_id"), "");
        String waNumber = objToStr(payload.get("wa_number"), "");
        String message  = objToStr(payload.get("message"), "");

        if (waNumber.isBlank() || message.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", "wa_number and message are required"));
        }
        return ResponseEntity.ok(whatsAppApiService.sendMessage(waNumber, message, groupId));
    }

    // ── BROADCAST ────────────────────────────────────────────────────────────

    @PostMapping("/broadcast")
    public ResponseEntity<Map<String, Object>> broadcast(@RequestBody Map<String, Object> payload) {
        String groupId  = objToStr(payload.get("group_id"), "");
        String waNumber = objToStr(payload.get("wa_number"), "");
        String message  = objToStr(payload.get("message"), "");

        if (waNumber.isBlank() || message.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", "wa_number and message are required"));
        }
        return ResponseEntity.ok(whatsAppApiService.broadcastToGroup(groupId, waNumber, message));
    }

    // ── MESSAGES ─────────────────────────────────────────────────────────────

    @GetMapping("/messages")
    public ResponseEntity<List<WhatsAppMessage>> getMessages(
            @RequestParam(required = false) String group_id) {
        if (group_id != null && !group_id.isBlank()) {
            return ResponseEntity.ok(whatsAppApiService.getMessagesByGroupId(group_id));
        }
        return ResponseEntity.ok(messageRepository.findAll());
    }

    // ── WEBHOOK VERIFICATION ──────────────────────────────────────────────────

    @GetMapping("/webhook")
    public ResponseEntity<String> verifyWebhook(
            @RequestParam("hub.mode") String mode,
            @RequestParam("hub.challenge") String challenge,
            @RequestParam("hub.verify_token") String verifyToken) {

        if ("subscribe".equals(mode) && webhookVerifyToken.equals(verifyToken)) {
            return ResponseEntity.ok(challenge);
        }
        return ResponseEntity.status(403).body("Forbidden");
    }

    // ── WEBHOOK INCOMING MESSAGES ─────────────────────────────────────────────

    @PostMapping("/webhook")
    public ResponseEntity<String> receiveWebhook(@RequestBody Map<String, Object> payload) {
        try {
            Object entryRaw = payload.get("entry");
            if (!(entryRaw instanceof List)) return ResponseEntity.ok("ok");
            List<?> entries = (List<?>) entryRaw;

            for (Object entryObj : entries) {
                if (!(entryObj instanceof Map)) continue;
                Map<?, ?> entry = (Map<?, ?>) entryObj;

                Object changesRaw = entry.get("changes");
                if (!(changesRaw instanceof List)) continue;
                List<?> changes = (List<?>) changesRaw;

                for (Object changeObj : changes) {
                    if (!(changeObj instanceof Map)) continue;
                    Map<?, ?> change = (Map<?, ?>) changeObj;

                    Object valueRaw = change.get("value");
                    if (!(valueRaw instanceof Map)) continue;
                    Map<?, ?> value = (Map<?, ?>) valueRaw;

                    Object messagesRaw = value.get("messages");
                    if (!(messagesRaw instanceof List)) continue;
                    List<?> messages = (List<?>) messagesRaw;

                    Object contactsRaw = value.get("contacts");
                    List<?> contacts = (contactsRaw instanceof List) ? (List<?>) contactsRaw : null;

                    for (Object msgObj : messages) {
                        if (!(msgObj instanceof Map)) continue;
                        Map<?, ?> msg = (Map<?, ?>) msgObj;

                        String from  = mapStr(msg, "from");
                        String waId  = mapStr(msg, "id");
                        String type  = mapStr(msg, "type");
                        if (type.isEmpty()) type = "text";

                        String text = "";
                        if ("text".equals(type)) {
                            Object textRaw = msg.get("text");
                            if (textRaw instanceof Map) {
                                text = mapStr((Map<?, ?>) textRaw, "body");
                            }
                        }

                        // Resolve sender display name from contacts metadata
                        String senderName = from;
                        if (contacts != null && !contacts.isEmpty()) {
                            Object c0 = contacts.get(0);
                            if (c0 instanceof Map) {
                                Object profileRaw = ((Map<?, ?>) c0).get("profile");
                                if (profileRaw instanceof Map) {
                                    String name = mapStr((Map<?, ?>) profileRaw, "name");
                                    if (!name.isEmpty()) senderName = name;
                                }
                            }
                        }

                        // Persist incoming message
                        WhatsAppMessage incoming = new WhatsAppMessage();
                        incoming.setGroup_id(from);
                        incoming.setSender_name(senderName);
                        incoming.setMessage_text(text);
                        incoming.setMessage_category("Inbound");
                        incoming.setMessage_date(
                                LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
                        incoming.setResponse_status("Pending");
                        incoming.setNotes("wa_message_id=" + waId);

                        Long accountId = appUserService.getLoggedInUserAccountId();
                        if (accountId != null) incoming.setAccountId(accountId);

                        messageRepository.save(incoming);
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("[WhatsApp Webhook] Error: " + e.getMessage());
        }
        return ResponseEntity.ok("ok");
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private static String objToStr(Object val, String fallback) {
        if (val == null) return fallback;
        String s = val.toString().trim();
        return s.isEmpty() ? fallback : s;
    }

    private static String mapStr(Map<?, ?> map, String key) {
        Object val = map.get(key);
        return val == null ? "" : val.toString();
    }
}