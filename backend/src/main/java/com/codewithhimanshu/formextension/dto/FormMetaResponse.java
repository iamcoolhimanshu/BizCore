package com.codewithhimanshu.formextension.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

/**
 * Complete metadata payload returned for a module's dynamic form.
 * Used by the React DynamicFormRenderer to build the form at runtime.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FormMetaResponse {
    private String moduleName;
    private List<SectionDto> sections;
    /** Visibility rules: { targetFieldKey: [VisibilityRuleDto, ...] } */
    private Map<String, List<VisibilityRuleDto>> visibilityRules;
}
