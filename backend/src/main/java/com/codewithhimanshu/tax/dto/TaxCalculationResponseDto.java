package com.codewithhimanshu.tax.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Universal Tax Calculation Response returned by the Enterprise Dynamic Tax Engine.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaxCalculationResponseDto {

    private boolean success;
    private String message;

    private String appliedTaxCode;
    private String appliedTaxName;
    private String appliedRuleCode;
    private Integer appliedRulePriority;
    private BigDecimal appliedTotalRate; // Total combined % rate

    private BigDecimal taxableAmount;
    private BigDecimal totalTaxAmount;
    private BigDecimal finalTransactionAmount; // taxableAmount + totalTaxAmount

    // Discrete GST components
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
    private BigDecimal otherTaxAmount;

    // Flags & Explanations
    private boolean isReverseCharge;
    private boolean isExempt;
    private BigDecimal exemptionPercentage;
    private String exemptionReason;
    private String placeOfSupplyType; // INTRA_STATE, INTER_STATE, EXPORT, SEZ
    private String calculationExplanation;

    @Builder.Default
    private List<TaxComponentBreakdownDto> componentBreakdowns = new ArrayList<>();

    @Builder.Default
    private List<TaxCalculationLineResultDto> lineResults = new ArrayList<>();
}
