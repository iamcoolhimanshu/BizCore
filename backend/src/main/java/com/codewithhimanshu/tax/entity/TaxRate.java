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
 * Effective-Dated Tax Rate History for a Tax Code.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_rate_history")
public class TaxRate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "tax_code", nullable = false, length = 50)
    private String taxCode;

    @Column(name = "rate", precision = 12, scale = 4, nullable = false)
    private BigDecimal rate;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    @Column(name = "jurisdiction_code", length = 50)
    private String jurisdictionCode;

    @Column(name = "min_taxable_amount", precision = 15, scale = 2)
    private BigDecimal minTaxableAmount;

    @Column(name = "max_taxable_amount", precision = 15, scale = 2)
    private BigDecimal maxTaxableAmount;

    /** ACTIVE / SUPERSEDED / SCHEDULED */
    @Column(name = "rate_status", length = 30)
    @Builder.Default
    private String rateStatus = "ACTIVE";

    @Column(name = "version")
    @Builder.Default
    private Integer version = 1;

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
