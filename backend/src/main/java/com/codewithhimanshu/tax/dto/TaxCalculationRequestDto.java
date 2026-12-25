package com.codewithhimanshu.tax.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Universal Tax Calculation Request accepted by the Enterprise Dynamic Tax Engine.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaxCalculationRequestDto {

    private Long accountId;
    private String module;            // ACCOUNTS_RECEIVABLE, ACCOUNTS_PAYABLE, SALES, PROCUREMENT, SERVICE
    private String transactionType;   // RECEIVABLE_INVOICE, AR_INVOICE, PURCHASE_INVOICE, SALES_ORDER
    private Long transactionId;
    private String transactionNumber;
    private LocalDate transactionDate;

    // Parties & Locations
    private Long customerId;
    private Long supplierId;
    private String originCountry;
    private String originState;
    private String destCountry;
    private String destState;
    private String placeOfSupply;     // INTRA_STATE, INTER_STATE, EXPORT, SEZ, or state code/name

    // Product & Financial parameters
    private Long productId;
    private String productCode;
    private String itemCategory;
    private String hsnSacCode;
    private String taxCategory;       // STANDARD, REDUCED, ZERO_RATED, EXEMPT, REVERSE_CHARGE

    private BigDecimal quantity;
    private BigDecimal unitPrice;
    private BigDecimal rawAmount;
    private BigDecimal discountAmount;
    private BigDecimal freightAmount;
    private BigDecimal additionalCharges;
    private BigDecimal taxableAmount;   // If pre-computed, else (rawAmount - discount + freight)

    private Boolean isTaxInclusive;     // Whether unit price / rawAmount already includes tax
    private String currency;

    // Optional override or explicit tax code requested
    private String requestedTaxCode;

    // Multi-line invoice calculation support
    private List<TaxCalculationLineItemDto> lineItems;
}
