package com.codewithhimanshu.dynamicform.entity;

import lombok.*;

import javax.persistence.*;

@Entity
@Table(name = "dynamic_form_section", indexes = {
    @Index(name = "idx_dfs_ext_id", columnList = "extension_id"),
    @Index(name = "idx_dfs_account", columnList = "account_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormSection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "extension_id", nullable = false)
    private Long extensionId;

    @Column(name = "section_code", length = 64)
    private String sectionCode;

    @Column(name = "section_name", nullable = false, length = 150)
    private String sectionName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "section_order", nullable = false)
    @Builder.Default
    private Integer sectionOrder = 0;

    @Column(name = "is_collapsible", nullable = false)
    @Builder.Default
    private Boolean collapsible = true;

    @Column(name = "default_expanded", nullable = false)
    @Builder.Default
    private Boolean defaultExpanded = true;

    @Column(name = "column_layout", nullable = false, length = 30)
    @Builder.Default
    private String columnLayout = "2-column"; // 1-column, 2-column, 3-column, 4-column

    @Column(name = "visibility_rule", columnDefinition = "TEXT")
    private String visibilityRule;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "account_id", nullable = false)
    @Builder.Default
    private Long accountId = 1L;
}
