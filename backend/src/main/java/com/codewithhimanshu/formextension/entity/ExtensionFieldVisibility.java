package com.codewithhimanshu.formextension.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores conditional visibility rules.
 * A field can be shown/hidden based on the value of another field.
 *
 * Example: Show "Qualified By" only when "qualification_status" = "Qualified"
 */
@Entity
@Table(name = "extension_field_visibility")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExtensionFieldVisibility {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The field that should be shown/hidden (target) */
    @Column(name = "target_field_key", nullable = false, length = 100)
    private String targetFieldKey;

    @Column(name = "module_name", nullable = false, length = 50)
    private String moduleName;

    /** The field whose value controls visibility (trigger) */
    @Column(name = "trigger_field_key", nullable = false, length = 100)
    private String triggerFieldKey;

    /**
     * Operator: EQUALS, NOT_EQUALS, CONTAINS, IS_EMPTY, IS_NOT_EMPTY,
     *           GREATER_THAN, LESS_THAN
     */
    @Column(name = "operator", nullable = false, length = 30)
    private String operator;

    /** Value to compare against (e.g. "Qualified") */
    @Column(name = "trigger_value", length = 300)
    private String triggerValue;

    /** SHOW or HIDE the target field when condition is met */
    @Column(name = "action", nullable = false, length = 10)
    private String action = "SHOW";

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
