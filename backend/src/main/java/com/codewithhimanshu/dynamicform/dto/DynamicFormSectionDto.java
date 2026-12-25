package com.codewithhimanshu.dynamicform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormSectionDto {
    private Long id;
    private Long extensionId;
    private String sectionCode;
    private String sectionName;
    private String description;
    private Integer sectionOrder;
    private Boolean collapsible;
    private Boolean defaultExpanded;
    private String columnLayout;
    private String visibilityRule;
    private boolean active;
    private Long accountId;

    private List<DynamicFormFieldDto> fields;
}
