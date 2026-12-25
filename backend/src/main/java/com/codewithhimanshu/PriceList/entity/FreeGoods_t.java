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
@Table(name = "rn_free_goods")
public class FreeGoods_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("scheme_id")
    @Column(name = "scheme_id")
    private Long schemeId;

    @JsonProperty("buy_product_id")
    @Column(name = "buy_product_id", nullable = false)
    private Long buyProductId;

    @JsonProperty("buy_qty")
    @Column(name = "buy_qty", precision = 15, scale = 3, nullable = false)
    private BigDecimal buyQty;

    @JsonProperty("free_product_id")
    @Column(name = "free_product_id", nullable = false)
    private Long freeProductId;

    @JsonProperty("free_qty")
    @Column(name = "free_qty", precision = 15, scale = 3, nullable = false)
    private BigDecimal freeQty;

    @JsonProperty("is_same_product")
    @Column(name = "is_same_product")
    private Boolean isSameProduct = false;

    @JsonProperty("max_free_qty")
    @Column(name = "max_free_qty", precision = 15, scale = 3)
    private BigDecimal maxFreeQty;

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
