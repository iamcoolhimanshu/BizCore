package com.codewithhimanshu.dynamicform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormRuleDto {
    private Long id;
    private Long extensionId;
    private String ruleName;
    private Integer ruleOrder;
    private String logicalOperator;
    private String conditionsJson;
    private String actionsJson;
    private boolean active;
}
