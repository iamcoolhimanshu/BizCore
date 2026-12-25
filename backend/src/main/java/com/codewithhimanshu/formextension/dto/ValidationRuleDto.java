package com.codewithhimanshu.formextension.dto;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ValidationRuleDto {
    private Long id;
    private String validationType;
    private String validationValue;
    private String errorMessage;
}
