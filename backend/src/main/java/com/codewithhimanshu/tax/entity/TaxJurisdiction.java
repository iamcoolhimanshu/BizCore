package com.codewithhimanshu.tax.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Tax Jurisdiction and Place of Supply Rules (Determines Intra-State CGST+SGST, Inter-State IGST, UTGST, Export 0%).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_jurisdiction_rule")
public class TaxJurisdiction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "jurisdiction_code", nullable = false, length = 50)
    private String jurisdictionCode;

    @Column(name = "jurisdiction_name", nullable = false, length = 100)
    private String jurisdictionName;

    @Column(name = "country_code", nullable = false, length = 10)
    @Builder.Default
    private String countryCode = "IN";

    @Column(name = "state_code", length = 50)
    private String stateCode;

    @Column(name = "is_union_territory")
    @Builder.Default
    private Boolean isUnionTerritory = false;

    /** DOMESTIC / INTER_STATE / INTRA_STATE / SEZ / EXPORT / IMPORT */
    @Column(name = "jurisdiction_type", length = 50)
    @Builder.Default
    private String jurisdictionType = "DOMESTIC";

    /** Primary component type: CGST_SGST, CGST_UTGST, IGST, VAT, CUSTOMS, ZERO_RATED */
    @Column(name = "default_tax_treatment", length = 50)
    @Builder.Default
    private String defaultTaxTreatment = "CGST_SGST";

    @Column(name = "description", length = 300)
    private String description;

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
