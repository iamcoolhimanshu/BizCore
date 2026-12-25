package com.codewithhimanshu.tax.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Tax Determination and Calculation Rule.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "rn_tax_calculation_rule")
public class TaxRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "rule_code", nullable = false, length = 60)
    private String ruleCode;

    @Column(name = "rule_name", nullable = false, length = 150)
    private String ruleName;

    @Column(name = "tax_code", nullable = false, length = 50)
    private String taxCode;

    /** SALES / PROCUREMENT / SERVICE / ALL */
    @Column(name = "applicable_module", length = 50)
    @Builder.Default
    private String applicableModule = "ALL";

    public String getModule() {
        return applicableModule != null ? applicableModule : "ALL";
    }

    public void setModule(String module) {
        this.applicableModule = module;
    }

    /** SALES_ORDER / RECEIVABLE_INVOICE / PURCHASE_ORDER / PURCHASE_INVOICE / CREDIT_NOTE / DEBIT_NOTE / ALL */
    @Column(name = "transaction_type", length = 50)
    @Builder.Default
    private String transactionType = "ALL";

    @Column(name = "product_id")
    private Long productId;

    @Column(name = "product_code", length = 100)
    private String productCode;

    @Column(name = "product_name", length = 250)
    private String productName;

    @Column(name = "item_category", length = 100)
    private String itemCategory;

    @Column(name = "hsn_sac_code", length = 20)
    private String hsnSacCode;

    @Column(name = "party_type", length = 30) // CUSTOMER, SUPPLIER, ALL
    @Builder.Default
    private String partyType = "ALL";

    @Column(name = "party_id")
    private Long partyId;

    @Column(name = "party_name", length = 150)
    private String partyName;

    @Column(name = "customer_supplier_tax_category", length = 50)
    private String customerSupplierTaxCategory;

    @Column(name = "tax_treatment", length = 50) // TAXABLE, EXEMPT, ZERO_RATED, NON_TAXABLE, REVERSE_CHARGE
    @Builder.Default
    private String taxTreatment = "TAXABLE";

    @Column(name = "pricing_basis", length = 30) // TAX_EXCLUSIVE, TAX_INCLUSIVE
    @Builder.Default
    private String pricingBasis = "TAX_EXCLUSIVE";

    @Column(name = "is_tax_inclusive")
    @Builder.Default
    private Boolean isTaxInclusive = false;

    public String getPricingTaxBasis() {
        if (pricingBasis != null && !pricingBasis.isBlank()) return pricingBasis;
        return Boolean.TRUE.equals(isTaxInclusive) ? "TAX_INCLUSIVE" : "TAX_EXCLUSIVE";
    }

    public void setPricingTaxBasis(String basis) {
        this.pricingBasis = basis;
        this.isTaxInclusive = "TAX_INCLUSIVE".equalsIgnoreCase(basis);
    }

    @Column(name = "jurisdiction_type", length = 50)
    private String jurisdictionType; // INTRA_STATE, INTER_STATE, EXPORT, SEZ, ALL

    @Column(name = "priority")
    @Builder.Default
    private Integer priority = 10;

    public String getRuleScope() {
        if ((productId != null && productId > 0) || (productCode != null && !productCode.isBlank())) {
            return "PRODUCT";
        }
        if ((itemCategory != null && !itemCategory.isBlank()) || (hsnSacCode != null && !hsnSacCode.isBlank())) {
            return "CATEGORY";
        }
        if ((partyId != null && partyId > 0) || (customerSupplierTaxCategory != null && !customerSupplierTaxCategory.isBlank())) {
            return "PARTY";
        }
        if (applicableModule != null && !"ALL".equalsIgnoreCase(applicableModule)) {
            return "MODULE";
        }
        return "DEFAULT";
    }

    @Column(name = "effective_from")
    private LocalDate effectiveFrom;

    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    @OneToMany(mappedBy = "rule", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<TaxRuleCondition> conditions = new ArrayList<>();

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
