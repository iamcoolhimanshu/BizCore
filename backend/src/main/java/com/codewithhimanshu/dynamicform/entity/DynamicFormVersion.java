package com.codewithhimanshu.dynamicform.entity;

import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "dynamic_form_version", indexes = {
    @Index(name = "idx_dfv_ext_id", columnList = "extension_id"),
    @Index(name = "idx_dfv_version", columnList = "extension_id, version_number"),
    @Index(name = "idx_dfv_account", columnList = "account_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "extension_id", nullable = false)
    private Long extensionId;

    @Column(name = "version_number", nullable = false)
    private Integer versionNumber;

    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private String status = "PUBLISHED"; // DRAFT, PUBLISHED, ARCHIVED

    @Lob
    @Column(name = "schema_snapshot", columnDefinition = "TEXT", nullable = false)
    private String schemaSnapshot; // Full JSON of sections, fields, options, rules

    @Column(name = "change_summary", columnDefinition = "TEXT")
    private String changeSummary;

    @Column(name = "total_fields")
    private Integer totalFields;

    @CreationTimestamp
    @Column(name = "published_at", updatable = false)
    private LocalDateTime publishedAt;

    @Column(name = "published_by")
    private Long publishedBy;

    @Column(name = "published_by_name", length = 100)
    private String publishedByName;

    @Column(name = "account_id", nullable = false)
    @Builder.Default
    private Long accountId = 1L;
}
