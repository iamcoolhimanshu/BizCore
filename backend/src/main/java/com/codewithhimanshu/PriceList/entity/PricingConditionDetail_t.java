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
@Table(name = "rn_pricing_condition_detail")
public class PricingConditionDetail_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("condition_header_id")
    @Column(name = "condition_header_id", nullable = false)
    private Long conditionHeaderId;

    @JsonProperty("scale_from_qty")
    @Column(name = "scale_from_qty", precision = 15, scale = 3)
    private BigDecimal scaleFromQty = BigDecimal.ZERO;

    @JsonProperty("scale_to_qty")
    @Column(name = "scale_to_qty", precision = 15, scale = 3)
    private BigDecimal scaleToQty;

    @JsonProperty("rate")
    @Column(name = "rate", precision = 15, scale = 4, nullable = false)
    private BigDecimal rate;

    @JsonProperty("calculation_type")
    @Column(name = "calculation_type", length = 20)
    private String calculationType = "PERCENTAGE"; // PERCENTAGE, FIXED_AMOUNT, PER_UNIT

    @JsonProperty("currency")
    @Column(name = "currency", length = 10)
    private String currency = "INR";

    @JsonProperty("uom")
    @Column(name = "uom", length = 20)
    private String uom;

    @JsonProperty("account_id")
    @Column(name = "account_id")
    private Long accountId;

    @JsonProperty("created_at")
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @JsonProperty("updated_at")
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
