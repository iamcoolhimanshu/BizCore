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
 * Central Tax Type Master (e.g. GST, CGST, SGST, IGST, UTGST, VAT, CESS, TDS, TCS, CUSTOMS).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_type_master", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"account_id", "type_code"})
})
public class TaxType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "type_code", nullable = false, length = 50)
    private String typeCode;

    @Column(name = "type_name", nullable = false, length = 100)
    private String typeName;

    public String getTaxTypeCode() {
        return typeCode;
    }

    public void setTaxTypeCode(String taxTypeCode) {
        if (taxTypeCode != null && !taxTypeCode.trim().isEmpty()) {
            this.typeCode = taxTypeCode;
        }
    }

    public String getTaxTypeName() {
        return typeName;
    }

    public void setTaxTypeName(String taxTypeName) {
        if (taxTypeName != null && !taxTypeName.trim().isEmpty()) {
            this.typeName = taxTypeName;
        }
    }

    @PrePersist
    @PreUpdate
    public void ensureCodeAndName() {
        if ((typeCode == null || typeCode.trim().isEmpty()) && typeName != null && !typeName.trim().isEmpty()) {
            typeCode = typeName.toUpperCase().replace(" ", "_");
        }
        if ((typeName == null || typeName.trim().isEmpty()) && typeCode != null && !typeCode.trim().isEmpty()) {
            typeName = typeCode;
        }
    }

    @Column(name = "description", length = 300)
    private String description;

    /** INPUT / OUTPUT / BOTH / WITHHOLDING */
    @Column(name = "tax_nature", nullable = false, length = 30)
    @Builder.Default
    private String taxNature = "BOTH";

    /** PERCENTAGE / FIXED_AMOUNT / TIERED */
    @Column(name = "calculation_basis", length = 30)
    @Builder.Default
    private String calculationBasis = "PERCENTAGE";

    @Column(name = "is_recoverable")
    @Builder.Default
    private Boolean isRecoverable = true;

    @Column(name = "is_compound_tax")
    @Builder.Default
    private Boolean isCompoundTax = false;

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
