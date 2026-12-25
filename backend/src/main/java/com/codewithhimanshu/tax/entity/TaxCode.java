package com.codewithhimanshu.tax.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Central Tax Code Master (e.g. GST-18, GST-12, GST-05, IGST-18, VAT-20, EXEMPT).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_code_master", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"account_id", "tax_code"})
})
public class TaxCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "tax_code", nullable = false, length = 50)
    private String taxCode;

    @Column(name = "tax_name", nullable = false, length = 150)
    private String taxName;

    @Column(name = "tax_type_code", nullable = false, length = 50)
    private String taxTypeCode; // FK to TaxType.typeCode (e.g. GST, VAT)

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "country_code", length = 10)
    @Builder.Default
    private String countryCode = "IN";

    @Column(name = "state_region", length = 100)
    private String stateRegion;

    /** Standard nominal tax rate % */
    @Column(name = "default_rate", precision = 12, scale = 4)
    @Builder.Default
    private BigDecimal defaultRate = BigDecimal.ZERO;

    /** PERCENTAGE / FIXED_AMOUNT / COMPOUND */
    @Column(name = "calculation_method", length = 30)
    @Builder.Default
    private String calculationMethod = "PERCENTAGE";

    @Column(name = "is_tax_inclusive")
    @Builder.Default
    private Boolean isTaxInclusive = false;

    @Column(name = "is_recoverable")
    @Builder.Default
    private Boolean isRecoverable = true;

    @Column(name = "tax_registration_required")
    @Builder.Default
    private Boolean taxRegistrationRequired = false;

    @Column(name = "effective_from")
    private LocalDate effectiveFrom;

    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    /** Comma-separated list: SALES_ORDER,RECEIVABLE_INVOICE,PURCHASE_ORDER,PURCHASE_INVOICE,ALL */
    @Column(name = "applicable_transactions", length = 300)
    @Builder.Default
    private String applicableTransactions = "ALL";

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "updated_by")
    private Long updatedBy;
}
