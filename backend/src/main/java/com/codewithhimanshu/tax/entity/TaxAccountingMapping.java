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
 * Tax Accounting Mapping — links tax components and tax natures to the existing Chart of Accounts (COA) for Central ARE.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_accounting_mapping")
public class TaxAccountingMapping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "tax_code", nullable = false, length = 50)
    private String taxCode;

    /** CGST, SGST, IGST, UTGST, CESS, TDS, TCS, RCM_INPUT, RCM_OUTPUT */
    @Column(name = "component_code", nullable = false, length = 50)
    private String componentCode;

    /** INPUT / OUTPUT / BOTH / WITHHOLDING / CLEARING */
    @Column(name = "tax_nature", nullable = false, length = 30)
    @Builder.Default
    private String taxNature = "OUTPUT";

    /** SALES / PROCUREMENT / ALL */
    @Column(name = "module", length = 50)
    @Builder.Default
    private String module = "ALL";

    /** DEBIT / CREDIT */
    @Column(name = "direction", length = 10)
    private String direction;

    @PrePersist
    @PreUpdate
    public void ensureDefaults() {
        if (direction == null || direction.trim().isEmpty()) {
            direction = "INPUT".equalsIgnoreCase(taxNature) ? "DEBIT" : "CREDIT";
        }
        if (module == null || module.trim().isEmpty()) {
            module = "ALL";
        }
    }

    /** Reference to existing GlChartOfAccount ID */
    @Column(name = "coa_account_id", nullable = false)
    private Long coaAccountId;

    @Column(name = "coa_account_code", length = 50)
    private String coaAccountCode;

    @Column(name = "coa_account_name", length = 150)
    private String coaAccountName;

    public String getMappingRole() {
        if (componentCode != null && !componentCode.isBlank()) {
            if (taxNature != null && !componentCode.toUpperCase().startsWith(taxNature.toUpperCase())) {
                return taxNature + "_" + componentCode;
            }
            return componentCode;
        }
        return taxNature != null ? taxNature : "";
    }

    public void setMappingRole(String role) {
        if (role != null && !role.isBlank()) {
            if (role.startsWith("OUTPUT_") || role.startsWith("INPUT_")) {
                this.taxNature = role.startsWith("OUTPUT_") ? "OUTPUT" : "INPUT";
                this.componentCode = role.substring(role.indexOf('_') + 1);
            } else {
                this.componentCode = role;
            }
        }
    }

    public String getDebitCredit() {
        if (direction != null && !direction.isBlank()) {
            return direction;
        }
        return "INPUT".equalsIgnoreCase(taxNature) ? "DEBIT" : "CREDIT";
    }

    public void setDebitCredit(String debitCredit) {
        this.direction = debitCredit;
    }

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
