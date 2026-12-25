package com.codewithhimanshu.partnerportal.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores per-user video-platform credentials (SSO / Partner Portal).
 * Passwords and secrets are AES-encrypted before saving.
 * Table: partner_credential
 */
@Entity
@Table(name = "partner_credential",
        uniqueConstraints = @UniqueConstraint(columnNames = {"account_id", "user_id", "platform_key"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class PartnerCredential_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ── Tenant / user scope ──────────────────────────────────────────────
    @Column(name = "account_id", nullable = false)
    private Long accountId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    // ── Platform info ────────────────────────────────────────────────────
    /** zoom | gmeet | teams | webex | jitsi | goto | custom */
    @Column(name = "platform_key", nullable = false, length = 30)
    private String platformKey;

    @Column(name = "platform_name", length = 100)
    private String platformName;

    /** User-given label, e.g. "My Work Zoom" */
    @Column(name = "custom_name", length = 200)
    private String customName;

    @Column(name = "portal_url", length = 500)
    private String portalUrl;

    // ── Login credentials (stored encrypted) ────────────────────────────
    @Column(name = "username", length = 300)
    private String username;

    @Column(name = "email", length = 300)
    private String email;

    /** AES-encrypted password (Base64) */
    @Column(name = "password_enc", columnDefinition = "TEXT")
    private String passwordEnc;

    /** AES-encrypted API key */
    @Column(name = "api_key_enc", columnDefinition = "TEXT")
    private String apiKeyEnc;

    /** AES-encrypted API secret */
    @Column(name = "api_secret_enc", columnDefinition = "TEXT")
    private String apiSecretEnc;

    @Column(name = "account_id_ext", length = 300)
    private String accountIdExt;      // Zoom accountId / workspace ID etc.

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    // ── SSO / behaviour flags ────────────────────────────────────────────
    @Column(name = "sso_enabled")
    private Boolean ssoEnabled = false;

    @Column(name = "auto_login")
    private Boolean autoLogin = false;

    @Column(name = "is_connected")
    private Boolean isConnected = false;

    @Column(name = "is_active")
    private Boolean isActive = true;

    // ── Audit ────────────────────────────────────────────────────────────
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "last_login_at")
    private LocalDateTime lastLoginAt;
}
