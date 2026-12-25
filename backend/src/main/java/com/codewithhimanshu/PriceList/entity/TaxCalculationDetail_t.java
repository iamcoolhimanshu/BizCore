package com.codewithhimanshu.PriceList.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_tax_calculation_detail")
public class TaxCalculationDetail_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("order_id")
    @Column(name = "order_id")
    private Long orderId;

    @JsonProperty("order_line_id")
    @Column(name = "order_line_id")
    private Long orderLineId;

    @JsonProperty("tax_rule_detail_id")
    @Column(name = "tax_rule_detail_id")
    private Long taxRuleDetailId;

    @JsonProperty("taxable_amount")
    @Column(name = "taxable_amount", precision = 14, scale = 4)
    private BigDecimal taxableAmount;

    @JsonProperty("cgst_pct")
    @Column(name = "cgst_pct", precision = 12, scale = 4)
    private BigDecimal cgstPct;

    @JsonProperty("cgst_amount")
    @Column(name = "cgst_amount", precision = 14, scale = 4)
    private BigDecimal cgstAmount;

    @JsonProperty("sgst_pct")
    @Column(name = "sgst_pct", precision = 12, scale = 4)
    private BigDecimal sgstPct;

    @JsonProperty("sgst_amount")
    @Column(name = "sgst_amount", precision = 14, scale = 4)
    private BigDecimal sgstAmount;

    @JsonProperty("igst_pct")
    @Column(name = "igst_pct", precision = 12, scale = 4)
    private BigDecimal igstPct;

    @JsonProperty("igst_amount")
    @Column(name = "igst_amount", precision = 14, scale = 4)
    private BigDecimal igstAmount;

    @JsonProperty("cess_pct")
    @Column(name = "cess_pct", precision = 12, scale = 4)
    private BigDecimal cessPct;

    @JsonProperty("cess_amount")
    @Column(name = "cess_amount", precision = 14, scale = 4)
    private BigDecimal cessAmount;

    @JsonProperty("total_tax_amount")
    @Column(name = "total_tax_amount", precision = 14, scale = 4)
    private BigDecimal totalTaxAmount;

    @JsonProperty("account_id")
    @Column(name = "account_id")
    private Long accountId;

    @JsonProperty("created_at")
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
