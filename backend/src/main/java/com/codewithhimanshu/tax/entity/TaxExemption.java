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
 * Tax Exemption and Reverse Charge (RCM) Management.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_exemption_master")
public class TaxExemption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    /** CUSTOMER / SUPPLIER / PRODUCT / TRANSACTION */
    @Column(name = "exemption_type", nullable = false, length = 30)
    @Builder.Default
    private String exemptionType = "CUSTOMER";

    @Column(name = "party_id")
    private Long partyId;

    @Column(name = "party_name", length = 150)
    private String partyName;

    @Column(name = "certificate_number", length = 100)
    private String certificateNumber;

    @Column(name = "valid_from", nullable = false)
    private LocalDate validFrom;

    @Column(name = "valid_to")
    private LocalDate validTo;

    @Column(name = "exemption_reason", length = 300)
    private String exemptionReason;

    /** 100% for full exemption, or partial (e.g. 50%) */
    @Column(name = "exemption_percentage", precision = 6, scale = 2)
    @Builder.Default
    private BigDecimal exemptionPercentage = BigDecimal.valueOf(100.0);

    @Column(name = "is_reverse_charge")
    @Builder.Default
    private Boolean isReverseCharge = false;

    /** Applicable tax code (e.g. GST-18) or ALL */
    @Column(name = "tax_code", length = 50)
    @Builder.Default
    private String taxCode = "ALL";

    /** ACTIVE / EXPIRED / REVOKED */
    @Column(name = "status", length = 30)
    @Builder.Default
    private String status = "ACTIVE";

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
