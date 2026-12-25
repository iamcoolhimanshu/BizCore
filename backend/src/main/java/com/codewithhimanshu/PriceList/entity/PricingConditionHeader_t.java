package com.codewithhimanshu.PriceList.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.datatype.jsr310.deser.LocalDateDeserializer;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateSerializer;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_pricing_condition_header")
public class PricingConditionHeader_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("condition_type")
    @Column(name = "condition_type", nullable = false, length = 50)
    private String conditionType;

    @JsonProperty("condition_key")
    @Column(name = "condition_key", length = 500)
    private String conditionKey; // e.g. CUSTOMER=101|PRODUCT=55|PRICELIST=3

    @JsonProperty("customer_id")
    @Column(name = "customer_id")
    private Long customerId;

    @JsonProperty("dealer_id")
    @Column(name = "dealer_id")
    private Long dealerId;

    @JsonProperty("product_id")
    @Column(name = "product_id")
    private Long productId;

    @JsonProperty("product_category")
    @Column(name = "product_category", length = 200)
    private String productCategory;

    @JsonProperty("price_list_id")
    @Column(name = "price_list_id")
    private Long priceListId;

    @JsonProperty("sales_org_id")
    @Column(name = "sales_org_id")
    private Long salesOrgId;

    @JsonProperty("region")
    @Column(name = "region", length = 100)
    private String region;

    @JsonProperty("valid_from")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    @JsonSerialize(using = LocalDateSerializer.class)
    @JsonDeserialize(using = LocalDateDeserializer.class)
    @Column(name = "valid_from", nullable = false)
    private LocalDate validFrom;

    @JsonProperty("valid_to")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    @JsonSerialize(using = LocalDateSerializer.class)
    @JsonDeserialize(using = LocalDateDeserializer.class)
    @Column(name = "valid_to")
    private LocalDate validTo;

    @JsonProperty("priority")
    @Column(name = "priority")
    private Integer priority = 1;

    @JsonProperty("is_active")
    @Column(name = "is_active")
    private Boolean isActive = true;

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
