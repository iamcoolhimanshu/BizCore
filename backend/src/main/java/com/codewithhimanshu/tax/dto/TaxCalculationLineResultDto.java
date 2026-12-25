package com.codewithhimanshu.tax.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Result details for a single line item within an invoice tax calculation.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaxCalculationLineResultDto {

    private Integer lineIndex;
    private Long productId;
    private String productCode;
    private String productName;
    private String itemCategory;
    private String hsnSacCode;

    private String appliedTaxCode;
    private String appliedTaxName;
    private String appliedRuleCode;
    private Integer appliedRulePriority;
    private BigDecimal appliedTotalRate;

    private BigDecimal taxableAmount;
    private BigDecimal totalTaxAmount;
    private BigDecimal finalLineAmount;

    // GST Components
    private BigDecimal cgstRate;
    private BigDecimal cgstAmount;
    private BigDecimal sgstRate;
    private BigDecimal sgstAmount;
    private BigDecimal utgstRate;
    private BigDecimal utgstAmount;
    private BigDecimal igstRate;
    private BigDecimal igstAmount;
    private BigDecimal cessRate;
    private BigDecimal cessAmount;

    private boolean isReverseCharge;
    private boolean isExempt;
    private String calculationExplanation;

    @Builder.Default
    private List<TaxComponentBreakdownDto> componentBreakdowns = new ArrayList<>();
}
