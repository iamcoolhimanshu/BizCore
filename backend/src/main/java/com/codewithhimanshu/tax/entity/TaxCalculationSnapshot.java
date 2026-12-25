package com.codewithhimanshu.tax.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Historical Tax Calculation Audit Snapshot — permanently stored for every transaction so future tax master edits never corrupt historical financial reporting.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_calc_snapshot")
public class TaxCalculationSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "module", nullable = false, length = 50)
    private String module; // ACCOUNTS_RECEIVABLE, ACCOUNTS_PAYABLE, SALES, PROCUREMENT, SERVICE

    @Column(name = "transaction_type", nullable = false, length = 50)
    private String transactionType; // RECEIVABLE_INVOICE, AR_INVOICE, PURCHASE_INVOICE, SALES_ORDER

    @Column(name = "transaction_id", nullable = false)
    private Long transactionId;

    @Column(name = "transaction_number", length = 100)
    private String transactionNumber;

    @Column(name = "line_id")
    private Long lineId;

    @Column(name = "tax_code", length = 50)
    private String taxCode;

    @Column(name = "tax_rule_code", length = 60)
    private String taxRuleCode;

    @Column(name = "taxable_amount", precision = 15, scale = 2)
    private BigDecimal taxableAmount;

    @Column(name = "applied_tax_rate", precision = 12, scale = 4)
    private BigDecimal appliedTaxRate;

    @Column(name = "cgst_rate", precision = 12, scale = 4)
    private BigDecimal cgstRate;

    @Column(name = "cgst_amount", precision = 15, scale = 2)
    private BigDecimal cgstAmount;

    @Column(name = "sgst_rate", precision = 12, scale = 4)
    private BigDecimal sgstRate;

    @Column(name = "sgst_amount", precision = 15, scale = 2)
    private BigDecimal sgstAmount;

    @Column(name = "utgst_rate", precision = 12, scale = 4)
    private BigDecimal utgstRate;

    @Column(name = "utgst_amount", precision = 15, scale = 2)
    private BigDecimal utgstAmount;

    @Column(name = "igst_rate", precision = 12, scale = 4)
    private BigDecimal igstRate;

    @Column(name = "igst_amount", precision = 15, scale = 2)
    private BigDecimal igstAmount;

    @Column(name = "cess_rate", precision = 12, scale = 4)
    private BigDecimal cessRate;

    @Column(name = "cess_amount", precision = 15, scale = 2)
    private BigDecimal cessAmount;

    @Column(name = "other_tax_amount", precision = 15, scale = 2)
    private BigDecimal otherTaxAmount;

    @Column(name = "total_tax_amount", precision = 15, scale = 2)
    private BigDecimal totalTaxAmount;

    @Column(name = "final_transaction_amount", precision = 15, scale = 2)
    private BigDecimal finalTransactionAmount;

    @Column(name = "is_reverse_charge")
    @Builder.Default
    private Boolean isReverseCharge = false;

    @Column(name = "is_exempt")
    @Builder.Default
    private Boolean isExempt = false;

    @Column(name = "place_of_supply", length = 100)
    private String placeOfSupply;

    @Column(name = "calculation_notes", length = 500)
    private String calculationNotes;

    @CreationTimestamp
    @Column(name = "calculated_at", updatable = false)
    private LocalDateTime calculatedAt;
}
