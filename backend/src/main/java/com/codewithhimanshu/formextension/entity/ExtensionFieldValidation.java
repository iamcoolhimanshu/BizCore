package com.codewithhimanshu.formextension.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores validation rules for a dynamic field.
 * Multiple rules can exist per field (e.g. min length AND regex).
 */
@Entity
@Table(name = "extension_field_validation")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExtensionFieldValidation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "field_master_id", nullable = false)
    private Long fieldMasterId;

    /**
     * Validation type: REQUIRED, MIN_LENGTH, MAX_LENGTH, REGEX,
     *                  MIN_VALUE, MAX_VALUE, EMAIL_FORMAT, PHONE_FORMAT, CUSTOM
     */
    @Column(name = "validation_type", nullable = false, length = 50)
    private String validationType;

    /**
     * Value for the rule, e.g.:
     *   MIN_LENGTH → "3"
     *   MAX_LENGTH → "255"
     *   REGEX      → "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
     *   MIN_VALUE  → "0"
     */
    @Column(name = "validation_value", length = 500)
    private String validationValue;

    /** Error message shown to user when this rule fails */
    @Column(name = "error_message", length = 500)
    private String errorMessage;

    @Column(name = "is_active")
    private boolean active = true;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
