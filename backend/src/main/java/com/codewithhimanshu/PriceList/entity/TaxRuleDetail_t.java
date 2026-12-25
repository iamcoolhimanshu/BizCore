package com.codewithhimanshu.PriceList.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_tax_rule_detail")
public class TaxRuleDetail_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("tax_rule_header_id")
    @Column(name = "tax_rule_header_id", nullable = false)
    private Long taxRuleHeaderId;

    @JsonProperty("category_id")
    @Column(name = "category_id")
    private Long categoryId;

    @JsonProperty("brand_id")
    @Column(name = "brand_id")
    private Long brandId;

    @JsonProperty("hsn_code")
    @Column(name = "hsn_code", length = 20)
    private String hsnCode;

    @JsonProperty("customer_group")
    @Column(name = "customer_group", length = 100)
    private String customerGroup;

    @JsonProperty("customer_id")
    @Column(name = "customer_id")
    private Long customerId;

    @JsonProperty("dealer_id")
    @Column(name = "dealer_id")
    private Long dealerId;

    @JsonProperty("origin_state")
    @Column(name = "origin_state", length = 100)
    private String originState;

    @JsonProperty("dest_state")
    @Column(name = "dest_state", length = 100)
    private String destState;

    @JsonProperty("gst_registration_type")
    @Column(name = "gst_registration_type", length = 50)
    private String gstRegistrationType; // REGISTERED / UNREGISTERED / COMPOSITION

    // ── Tax type driving which fields below are relevant ──
    // GST (India) | VAT (UK/EU/etc) | HST (Canada) | SALES_TAX (US) | CONSUMPTION_TAX (Japan)
    @JsonProperty("tax_type")
    @Column(name = "tax_type", length = 30)
    private String taxType = "GST";

    // Country this slab applies to. Auto-set by frontend when tax_type changes
    // (GST->IN, VAT->GB, HST->CA, SALES_TAX->US, CONSUMPTION_TAX->JP) but editable.
    @JsonProperty("country_code")
    @Column(name = "country_code", length = 5)
    private String countryCode = "IN";

    @JsonProperty("tax_rate")
    @Column(name = "tax_rate", precision = 12, scale = 4)
    private BigDecimal taxRate; // total tax %, e.g. 18.00

    // GST (India): split into CGST/SGST for intra-state, IGST for inter-state.
    @JsonProperty("cgst_rate")
    @Column(name = "cgst_rate", precision = 12, scale = 4)
    private BigDecimal cgstRate;

    @JsonProperty("sgst_rate")
    @Column(name = "sgst_rate", precision = 12, scale = 4)
    private BigDecimal sgstRate;

    @JsonProperty("igst_rate")
    @Column(name = "igst_rate", precision = 12, scale = 4)
    private BigDecimal igstRate;

    // HST (Canada): single blended rate — reuses tax_rate, no split needed.
    // VAT (UK/EU/etc): single rate — reuses tax_rate, no split needed.
    // SALES_TAX (US): state + local components.
    @JsonProperty("state_tax_rate")
    @Column(name = "state_tax_rate", precision = 12, scale = 4)
    private BigDecimal stateTaxRate;

    @JsonProperty("local_tax_rate")
    @Column(name = "local_tax_rate", precision = 12, scale = 4)
    private BigDecimal localTaxRate;

    @JsonProperty("cess_rate")
    @Column(name = "cess_rate", precision = 12, scale = 4)
    private BigDecimal cessRate;

    @JsonProperty("priority")
    @Column(name = "priority")
    private Integer priority = 1;

    @JsonProperty("is_active")
    @Column(name = "is_active")
    private Boolean isActive = true;

    @JsonProperty("created_at")
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @JsonProperty("updated_at")
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
