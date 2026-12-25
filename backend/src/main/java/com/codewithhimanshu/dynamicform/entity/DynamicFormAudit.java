package com.codewithhimanshu.dynamicform.entity;

import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "dynamic_form_audit", indexes = {
    @Index(name = "idx_dfa_ext_id", columnList = "extension_id"),
    @Index(name = "idx_dfa_action", columnList = "action"),
    @Index(name = "idx_dfa_account", columnList = "account_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormAudit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "extension_id", nullable = false)
    private Long extensionId;

    @Column(name = "extension_code", length = 64)
    private String extensionCode;

    @Column(name = "action", nullable = false, length = 50)
    private String action; // CREATED, UPDATED, VALIDATED, PUBLISHED, UNPUBLISHED, ROLLED_BACK, CLONED, DEACTIVATED, DELETED, VALUES_SAVED

    @Column(name = "details", columnDefinition = "TEXT")
    private String details;

    @Column(name = "performed_by")
    private Long performedBy;

    @Column(name = "performed_by_name", length = 100)
    private String performedByName;

    @CreationTimestamp
    @Column(name = "performed_at", updatable = false)
    private LocalDateTime performedAt;

    @Column(name = "account_id", nullable = false)
    @Builder.Default
    private Long accountId = 1L;
}
