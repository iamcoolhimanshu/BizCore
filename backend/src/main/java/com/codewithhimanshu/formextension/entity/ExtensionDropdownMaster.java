package com.codewithhimanshu.formextension.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores dropdown option values for dynamic DROPDOWN / MULTI_SELECT fields.
 * Grouped by a master_code that is referenced from ExtensionFieldMaster.dropdownMasterCode.
 */
@Entity
@Table(name = "extension_dropdown_master")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExtensionDropdownMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Logical group key, e.g. "BUDGET_RANGE".
     * Matched with ExtensionFieldMaster.dropdownMasterCode.
     */
    @Column(name = "master_code", nullable = false, length = 100)
    private String masterCode;

    /** The stored value sent to/from the API */
    @Column(name = "option_value", nullable = false, length = 300)
    private String optionValue;

    /** The label displayed in the UI (may differ from optionValue) */
    @Column(name = "option_label", nullable = false, length = 300)
    private String optionLabel;

    @Column(name = "sort_order")
    private Integer sortOrder = 0;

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
