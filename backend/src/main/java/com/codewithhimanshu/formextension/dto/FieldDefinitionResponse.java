package com.codewithhimanshu.formextension.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Full field definition returned to the frontend for form rendering.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FieldDefinitionResponse {
    private Long id;
    private String moduleName;
    private String fieldKey;
    private String fieldLabel;
    private String fieldType;
    private String sectionName;
    private Integer sortOrder;
    private boolean required;
    private boolean active;
    private String placeholder;
    private String defaultValue;
    private String dropdownMasterCode;
    private List<ValidationRuleDto> validations;
    private List<DropdownOptionDto> dropdownOptions;  // pre-loaded options
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
