package com.codewithhimanshu.formextension.dto;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class VisibilityRuleDto {
    private Long id;
    private String targetFieldKey;
    private String triggerFieldKey;
    private String operator;
    private String triggerValue;
    private String action; // SHOW or HIDE
}
