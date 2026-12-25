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
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_order_discount")
public class OrderDiscount_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("scheme_id")
    @Column(name = "scheme_id")
    private Long schemeId;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @JsonProperty("min_order_value")
    @Column(name = "min_order_value", precision = 15, scale = 2, nullable = false)
    private BigDecimal minOrderValue = BigDecimal.ZERO;

    @JsonProperty("max_order_value")
    @Column(name = "max_order_value", precision = 15, scale = 2)
    private BigDecimal maxOrderValue;

    @JsonProperty("discount_type")
    @Column(name = "discount_type", length = 20)
    private String discountType = "PERCENTAGE"; // PERCENTAGE, FIXED_AMOUNT

    @JsonProperty("discount_value")
    @Column(name = "discount_value", precision = 15, scale = 4, nullable = false)
    private BigDecimal discountValue = BigDecimal.ZERO;

    @JsonProperty("customer_id")
    @Column(name = "customer_id")
    private Long customerId;

    @JsonProperty("valid_from")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    @JsonSerialize(using = LocalDateSerializer.class)
    @JsonDeserialize(using = LocalDateDeserializer.class)
    @Column(name = "valid_from")
    private LocalDate validFrom;

    @JsonProperty("valid_to")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    @JsonSerialize(using = LocalDateSerializer.class)
    @JsonDeserialize(using = LocalDateDeserializer.class)
    @Column(name = "valid_to")
    private LocalDate validTo;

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
