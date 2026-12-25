package com.codewithhimanshu.formextension.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores the actual runtime values of dynamic fields for each record.
 * Uses EAV (Entity-Attribute-Value) pattern:
 *   one row per (module, recordId, fieldKey).
 *
 * Example: module=LEADS, recordId=42, fieldKey=budget_range, fieldValue=500000
 */
@Entity
@Table(name = "extension_data_value",
       uniqueConstraints = @UniqueConstraint(columnNames = {"module_name", "record_id", "field_key", "account_id"}),
       indexes = {
           @Index(name = "idx_ext_data_module_record", columnList = "module_name,record_id,account_id"),
           @Index(name = "idx_ext_data_field", columnList = "field_key")
       })
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExtensionDataValue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "module_name", nullable = false, length = 50)
    private String moduleName;

    /** ID of the core record (e.g. leads.id or deals.id) */
    @Column(name = "record_id", nullable = false)
    private Long recordId;

    /** The field key from ExtensionFieldMaster */
    @Column(name = "field_key", nullable = false, length = 100)
    private String fieldKey;

    /** All values stored as TEXT. Caller parses based on field_type. */
    @Column(name = "field_value", columnDefinition = "TEXT")
    private String fieldValue;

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
