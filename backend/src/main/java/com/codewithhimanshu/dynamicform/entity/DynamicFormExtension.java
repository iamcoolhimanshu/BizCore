package com.codewithhimanshu.dynamicform.entity;

import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "dynamic_form_extension", indexes = {
    @Index(name = "idx_dfe_code", columnList = "extension_code", unique = true),
    @Index(name = "idx_dfe_module_entity", columnList = "target_module, target_entity"),
    @Index(name = "idx_dfe_status", columnList = "status"),
    @Index(name = "idx_dfe_account", columnList = "account_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormExtension {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "extension_code", nullable = false, unique = true, length = 64)
    private String extensionCode;

    @Column(name = "extension_name", nullable = false, length = 150)
    private String extensionName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "target_module", nullable = false, length = 80)
    private String targetModule;

    @Column(name = "target_entity", nullable = false, length = 80)
    private String targetEntity;

    @Column(name = "target_form", nullable = false, length = 120)
    private String targetForm;

    @Column(name = "extension_category", length = 60)
    private String extensionCategory;

    @Column(name = "status", nullable = false, length = 30)
    private String status; // DRAFT, VALIDATED, PUBLISHED, INACTIVE, ARCHIVED

    @Column(name = "current_version", nullable = false)
    @Builder.Default
    private Integer currentVersion = 1;

    @Column(name = "published_version_id")
    private Long publishedVersionId;

    @Column(name = "total_fields")
    @Builder.Default
    private Integer totalFields = 0;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "is_deleted", nullable = false)
    @Builder.Default
    private boolean deleted = false;

    @Column(name = "account_id", nullable = false)
    @Builder.Default
    private Long accountId = 1L;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "created_by_name", length = 100)
    private String createdByName;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_by")
    private Long updatedBy;

    @Column(name = "updated_by_name", length = 100)
    private String updatedByName;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
