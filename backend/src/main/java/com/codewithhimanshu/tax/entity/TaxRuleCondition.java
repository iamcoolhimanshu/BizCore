package com.codewithhimanshu.tax.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;

/**
 * Dynamic condition for Tax Rule (e.g., placeOfSupply EQUALS INTER_STATE, customerType EQUALS SEZ, amount GREATER_THAN 50000).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_rule_condition")
public class TaxRuleCondition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rule_id", nullable = false)
    @JsonIgnore
    private TaxRule rule;

    @Column(name = "field_name", nullable = false, length = 60)
    private String fieldName; // placeOfSupply, itemCategory, customerTaxCategory, originState, destState, isRcm, totalAmount

    /** EQUALS / NOT_EQUALS / IN / NOT_IN / GREATER_THAN / LESS_THAN / CONTAINS */
    @Column(name = "operator", nullable = false, length = 30)
    @Builder.Default
    private String operator = "EQUALS";

    @Column(name = "field_value", nullable = false, length = 300)
    private String fieldValue;

    /** AND / OR */
    @Column(name = "logical_operator", length = 10)
    @Builder.Default
    private String logicalOperator = "AND";
}
