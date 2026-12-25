package com.codewithhimanshu.tax.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Line item payload for line-level and multi-product invoice tax calculation.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaxCalculationLineItemDto {

    private Integer lineIndex;
    private Long productId;
    private String productCode;
    private String productName;
    private String itemCategory;
    private String hsnSacCode;
    private String taxCategory;
    private String requestedTaxCode;

    private BigDecimal quantity;
    private BigDecimal unitPrice;
    private BigDecimal rawAmount;
    private BigDecimal discountAmount;
    private BigDecimal freightAmount;
    private BigDecimal additionalCharges;
    private BigDecimal taxableAmount;

    private Boolean isTaxInclusive;
    private Boolean taxOverrideAllowed;
    private BigDecimal taxOverrideRate;
}
