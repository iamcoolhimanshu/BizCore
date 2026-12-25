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
public class DynamicFormFieldDto {
    private Long id;
    private Long extensionId;
    private Long sectionId;
    private String fieldKey;
    private String fieldLabel;
    private String fieldType;
    private String placeholder;
    private String helpText;
    private String description;
    private String defaultValue;
    private Integer fieldOrder;
    private String fieldWidth;
    private Boolean required;
    private Boolean uniqueField;
    private Boolean readOnly;
    private Boolean disabled;
    private Boolean hidden;
    private Integer minLength;
    private Integer maxLength;
    private Double minValue;
    private Double maxValue;
    private String regexPattern;
    private String regexMessage;
    private String formulaExpression;
    private String lookupTarget;
    private String optionsJson;
    private boolean active;
    private Long accountId;

    private List<DynamicFormOptionDto> options;
}
