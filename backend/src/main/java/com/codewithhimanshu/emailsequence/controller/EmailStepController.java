package com.codewithhimanshu.emailsequence.controller;

import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.emailsequence.entity.EmailStep;
import com.codewithhimanshu.emailsequence.service.EmailStepService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/EmailStep")
@CrossOrigin("*")
public class EmailStepController {

    @Autowired
    private EmailStepService service;

    @Autowired
    private EmailService emailService;

    @PostMapping("")
    public EmailStep save(@RequestBody EmailStep data) {
        return service.save(data);
    }

    @PutMapping("/{id}")
    public EmailStep update(@RequestBody EmailStep data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @GetMapping("")
    public List<EmailStep> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public EmailStep getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/by-sequence/{sequenceId}")
    public List<EmailStep> getBySequenceId(@PathVariable String sequenceId) {
        return service.getBySequenceId(sequenceId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }

    @PostMapping("/preview")
    public ResponseEntity<Map<String, Object>> sendPreview(@RequestBody Map<String, String> payload) {
        String to      = payload.get("email");
        String subject = payload.get("subject");
        String body    = payload.get("body");

        if (to == null || to.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "email is required"));
        }
        if (subject == null || subject.isBlank()) subject = "(Preview Email)";
        if (body == null || body.isBlank()) body = "<p>No content.</p>";

        String previewBanner = "<div style='background:#FEF3C7;border:2px solid #D97706;border-radius:8px;"
                + "padding:10px 16px;margin-bottom:20px;font-family:sans-serif;font-size:13px;color:#92400E;'>"
                + "⚠️ <strong>PREVIEW EMAIL</strong> — This is a test message sent from SURE CRM Email Sequence.</div>";
        String finalBody = previewBanner + body;

        try {
            emailService.sendEmailWithAttachment(to, "[PREVIEW] " + subject, finalBody);
            return ResponseEntity.ok(Map.of("success", true, "message", "Preview sent to " + to));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("success", false, "error", e.getMessage()));
        }
    }
}
