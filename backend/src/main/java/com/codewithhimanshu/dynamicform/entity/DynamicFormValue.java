package com.codewithhimanshu.dynamicform.entity;

import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "dynamic_form_value", indexes = {
    @Index(name = "idx_dfval_record", columnList = "target_module, target_entity, record_id"),
    @Index(name = "idx_dfval_field_key", columnList = "field_key"),
    @Index(name = "idx_dfval_ext_id", columnList = "extension_id"),
    @Index(name = "idx_dfval_account", columnList = "account_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormValue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "extension_id", nullable = false)
    private Long extensionId;

    @Column(name = "field_id")
    private Long fieldId;

    @Column(name = "target_module", nullable = false, length = 80)
    private String targetModule;

    @Column(name = "target_entity", nullable = false, length = 80)
    private String targetEntity;

    @Column(name = "record_id", nullable = false, length = 100)
    private String recordId; // ID of the business record (e.g. customer ID, order ID)

    @Column(name = "field_key", nullable = false, length = 80)
    private String fieldKey;

    @Column(name = "field_type", nullable = false, length = 40)
    private String fieldType;

    // Typed storage columns for safe querying and integrity
    @Column(name = "text_value", columnDefinition = "TEXT")
    private String textValue;

    @Column(name = "number_value")
    private Double numberValue;

    @Column(name = "date_value")
    private LocalDateTime dateValue;

    @Column(name = "boolean_value")
    private Boolean booleanValue;

    @Column(name = "json_value", columnDefinition = "TEXT")
    private String jsonValue; // For arrays, multi-select, complex objects, file metadata

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "account_id", nullable = false)
    @Builder.Default
    private Long accountId = 1L;

    @Column(name = "created_by")
    private Long createdBy;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_by")
    private Long updatedBy;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
