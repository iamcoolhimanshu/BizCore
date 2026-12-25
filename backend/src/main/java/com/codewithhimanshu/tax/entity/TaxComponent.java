package com.codewithhimanshu.tax.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Tax Component Configuration (e.g., Parent GST-18 has Components: CGST 9%, SGST 9% for Intra-state; IGST 18% for Inter-state).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_component_config")
public class TaxComponent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "component_code", nullable = false, length = 50)
    private String componentCode; // CGST, SGST, UTGST, IGST, STATE_TAX, LOCAL_TAX, CESS

    @Column(name = "component_name", nullable = false, length = 100)
    private String componentName;

    @Column(name = "parent_tax_code", nullable = false, length = 50)
    private String parentTaxCode;

    /** Component percentage rate (e.g. 9.00 for CGST) or formula */
    @Column(name = "rate_percentage", precision = 12, scale = 4, nullable = false)
    @Builder.Default
    private BigDecimal ratePercentage = BigDecimal.ZERO;

    /** Calculation order sequence */
    @Column(name = "calc_sequence")
    @Builder.Default
    private Integer calcSequence = 1;

    /** INTRA_STATE, INTER_STATE, EXPORT, SEZ, ALL */
    @Column(name = "applicable_jurisdiction_type", length = 50)
    @Builder.Default
    private String applicableJurisdictionType = "ALL";

    /** INPUT / OUTPUT / BOTH */
    @Column(name = "accounting_nature", length = 30)
    @Builder.Default
    private String accountingNature = "BOTH";

    @Column(name = "is_recoverable")
    @Builder.Default
    private Boolean isRecoverable = true;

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
