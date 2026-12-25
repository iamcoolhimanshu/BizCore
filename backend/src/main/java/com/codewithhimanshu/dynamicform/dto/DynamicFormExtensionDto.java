package com.codewithhimanshu.dynamicform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormExtensionDto {
    private Long id;
    private String extensionCode;
    private String extensionName;
    private String description;
    private String targetModule;
    private String targetEntity;
    private String targetForm;
    private String extensionCategory;
    private String status;
    private Integer currentVersion;
    private Long publishedVersionId;
    private Integer totalFields;
    private boolean active;
    private Long accountId;
    private Long createdBy;
    private String createdByName;
    private LocalDateTime createdAt;
    private Long updatedBy;
    private String updatedByName;
    private LocalDateTime updatedAt;

    // Nested payload for full builder state save / publish
    private List<DynamicFormSectionDto> sections;
    private List<DynamicFormFieldDto> fields;
    private List<DynamicFormRuleDto> rules;
}
