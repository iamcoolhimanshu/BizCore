package com.codewithhimanshu.dynamicform.entity;

import lombok.*;

import javax.persistence.*;

@Entity
@Table(name = "dynamic_form_rule", indexes = {
    @Index(name = "idx_dfr_ext_id", columnList = "extension_id"),
    @Index(name = "idx_dfr_account", columnList = "account_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "extension_id", nullable = false)
    private Long extensionId;

    @Column(name = "rule_name", nullable = false, length = 150)
    private String ruleName;

    @Column(name = "rule_order", nullable = false)
    @Builder.Default
    private Integer ruleOrder = 0;

    @Column(name = "logical_operator", nullable = false, length = 10)
    @Builder.Default
    private String logicalOperator = "AND"; // AND, OR

    @Column(name = "conditions_json", columnDefinition = "TEXT", nullable = false)
    private String conditionsJson; // [{"sourceField": "customerType", "operator": "EQUALS", "value": "Corporate"}]

    @Column(name = "actions_json", columnDefinition = "TEXT", nullable = false)
    private String actionsJson; // [{"targetField": "gstNumber", "action": "SHOW"}, {"targetField": "annualTurnover", "action": "MAKE_REQUIRED"}]

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "account_id", nullable = false)
    @Builder.Default
    private Long accountId = 1L;
}
