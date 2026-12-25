package com.codewithhimanshu.formextension.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores dynamic field definitions for any module (LEADS, DEALS, etc.)
 * One row = one custom field definition.
 */
@Entity
@Table(name = "extension_field_master",
       uniqueConstraints = @UniqueConstraint(columnNames = {"module_name", "field_key", "account_id"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExtensionFieldMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** e.g. "LEADS", "DEALS" */
    @Column(name = "module_name", nullable = false, length = 50)
    private String moduleName;

    /** Unique key used as JSON key and column reference, e.g. "budget_range" */
    @Column(name = "field_key", nullable = false, length = 100)
    private String fieldKey;

    /** Human-readable label shown in UI, e.g. "Budget Range" */
    @Column(name = "field_label", nullable = false, length = 200)
    private String fieldLabel;

    /**
     * Field type: TEXT, NUMBER, DATE, DATETIME, BOOLEAN,
     *             DROPDOWN, MULTI_SELECT, TEXTAREA, EMAIL, PHONE, URL
     */
    @Column(name = "field_type", nullable = false, length = 50)
    private String fieldType;

    /** Which section/tab this field belongs to, e.g. "Lead Information" */
    @Column(name = "section_name", length = 200)
    private String sectionName;

    /** Display order within the section (lower = first) */
    @Column(name = "sort_order")
    private Integer sortOrder = 0;

    /** Whether this field is mandatory */
    @Column(name = "is_required")
    private boolean required = false;

    /** Whether this field is currently active/visible */
    @Column(name = "is_active")
    private boolean active = true;

    /** Placeholder text shown inside the input */
    @Column(name = "placeholder", length = 300)
    private String placeholder;

    /** Default value (stored as string, parsed at runtime) */
    @Column(name = "default_value", length = 500)
    private String defaultValue;

    /**
     * For DROPDOWN / MULTI_SELECT fields that use a master code
     * e.g. "BUDGET_RANGE" → resolved via extension_dropdown_master
     */
    @Column(name = "dropdown_master_code", length = 100)
    private String dropdownMasterCode;

    /** Tenant/account isolation */
    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
