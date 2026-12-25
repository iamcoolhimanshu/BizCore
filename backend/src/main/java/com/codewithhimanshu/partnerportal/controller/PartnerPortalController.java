package com.codewithhimanshu.partnerportal.controller;

import com.codewithhimanshu.partnerportal.entity.PartnerCredential_t;
import com.codewithhimanshu.partnerportal.service.PartnerPortalService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller — Partner Portal (Video Platform Credentials + SSO)
 *
 * Base URL: /partner-portal
 *
 * Endpoints:
 *   GET    /partner-portal/credentials          → list my credentials (masked)
 *   POST   /partner-portal/credentials          → save / upsert credential
 *   DELETE /partner-portal/credentials/{id}     → soft-delete one
 *   DELETE /partner-portal/credentials          → wipe all mine
 *   GET    /partner-portal/credentials/{id}/sso → get decrypted (for SSO launch)
 */
@Slf4j
@RestController
@RequestMapping("/partner-portal")
@CrossOrigin("*")
public class PartnerPortalController {

    @Autowired
    private PartnerPortalService service;

    // ── GET all credentials for logged-in user ──────────────────────────
    @GetMapping("/credentials")
    public ResponseEntity<List<PartnerCredential_t>> getMyCredentials() {
        return ResponseEntity.ok(service.getMyCredentials());
    }

    // ── SAVE (create or update by platform key) ─────────────────────────
    @PostMapping("/credentials")
    public ResponseEntity<PartnerCredential_t> saveCredential(
            @RequestBody PartnerCredential_t body) {
        PartnerCredential_t saved = service.saveCredential(body);
        return ResponseEntity.ok(saved);
    }

    // ── SOFT-DELETE one credential ───────────────────────────────────────
    @DeleteMapping("/credentials/{id}")
    public ResponseEntity<Map<String, String>> deleteCredential(@PathVariable Long id) {
        service.deleteCredential(id);
        return ResponseEntity.ok(Map.of("status", "deleted", "id", String.valueOf(id)));
    }

    // ── WIPE ALL credentials for user ───────────────────────────────────
    @DeleteMapping("/credentials")
    public ResponseEntity<Map<String, String>> deleteAll() {
        service.deleteAllMyCredentials();
        return ResponseEntity.ok(Map.of("status", "all_deleted"));
    }

    // ── SSO: Get DECRYPTED credential for portal launch ─────────────────
    // Frontend should open the portal URL directly — this just returns
    // the decrypted values so the browser can auto-fill if needed.
    @GetMapping("/credentials/{id}/sso")
    public ResponseEntity<Map<String, String>> getSsoCredential(@PathVariable Long id) {
        Map<String, String> cred = service.getDecryptedCredential(id);
        return ResponseEntity.ok(cred);
    }
}
