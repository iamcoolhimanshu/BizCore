package com.codewithhimanshu.dynamicform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormRuntimeSchemaDto {
    private Long extensionId;
    private String extensionCode;
    private String extensionName;
    private String targetModule;
    private String targetEntity;
    private String targetForm;
    private Integer version;
    private List<DynamicFormSectionDto> sections;
    private List<DynamicFormFieldDto> fields;
    private List<DynamicFormRuleDto> rules;
    private Map<String, Object> recordValues;
}
