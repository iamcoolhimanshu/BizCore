package com.codewithhimanshu.formextension.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores section/tab layout metadata for a module.
 * Defines the visual grouping of fields in the form.
 */
@Entity
@Table(name = "extension_form_layout")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExtensionFormLayout {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** e.g. "LEADS", "DEALS" */
    @Column(name = "module_name", nullable = false, length = 50)
    private String moduleName;

    /** Section name shown as a heading in the form */
    @Column(name = "section_name", nullable = false, length = 200)
    private String sectionName;

    /** Optional tab label — null means default single-tab form */
    @Column(name = "tab_name", length = 100)
    private String tabName;

    /** Display order of sections (lower = first) */
    @Column(name = "sort_order")
    private Integer sortOrder = 0;

    /** Columns per row in this section: 1 or 2 */
    @Column(name = "columns")
    private Integer columns = 2;

    /** Optional icon name (MUI icon string) for the section header */
    @Column(name = "icon_name", length = 100)
    private String iconName;

    @Column(name = "is_active")
    private boolean active = true;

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
