package com.codewithhimanshu.dynamicform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormOptionDto {
    private Long id;
    private Long fieldId;
    private String optionLabel;
    private String optionValue;
    private Integer optionOrder;
    private Boolean defaultOption;
    private String colorCode;
    private boolean active;
}
