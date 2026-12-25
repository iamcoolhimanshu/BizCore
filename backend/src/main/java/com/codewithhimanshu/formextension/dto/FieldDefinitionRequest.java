package com.codewithhimanshu.formextension.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

// ─── Field Definition DTOs ────────────────────────────────────────────────────

/**
 * Request body for creating / updating a dynamic field definition.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FieldDefinitionRequest {
    private String moduleName;
    private String fieldKey;
    private String fieldLabel;
    private String fieldType;       // TEXT, NUMBER, DATE, DROPDOWN, etc.
    private String sectionName;
    private Integer sortOrder;
    private boolean required;
    private String placeholder;
    private String defaultValue;
    private String dropdownMasterCode;
    private List<ValidationRuleRequest> validations;
}
