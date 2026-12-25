package com.codewithhimanshu.formextension.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores change history for dynamic field values.
 * Written whenever a field value is created or updated.
 */
@Entity
@Table(name = "extension_audit_log",
       indexes = {
           @Index(name = "idx_ext_audit_module_record", columnList = "module_name,record_id,account_id")
       })
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExtensionAuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "module_name", nullable = false, length = 50)
    private String moduleName;

    @Column(name = "record_id", nullable = false)
    private Long recordId;

    @Column(name = "field_key", nullable = false, length = 100)
    private String fieldKey;

    @Column(name = "old_value", columnDefinition = "TEXT")
    private String oldValue;

    @Column(name = "new_value", columnDefinition = "TEXT")
    private String newValue;

    /** CREATE or UPDATE */
    @Column(name = "action_type", length = 20)
    private String actionType;

    @Column(name = "performed_by", length = 200)
    private String performedBy;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
