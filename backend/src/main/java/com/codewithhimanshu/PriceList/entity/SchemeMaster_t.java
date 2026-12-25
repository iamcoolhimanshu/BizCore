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
@Table(name = "rn_scheme_master")
public class SchemeMaster_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("scheme_code")
    @Column(name = "scheme_code", nullable = false, length = 50, unique = true)
    private String schemeCode;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "description", length = 1000)
    private String description;

    @JsonProperty("scheme_type")
    @Column(name = "scheme_type", length = 50)
    private String schemeType = "QTY_DISCOUNT"; // QTY_DISCOUNT, VALUE_DISCOUNT, BUY_X_GET_Y, ORDER_DISCOUNT, FREE_GOOD

    @JsonProperty("applicable_level")
    @Column(name = "applicable_level", length = 20)
    private String applicableLevel = "ITEM"; // ITEM, ORDER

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

    @JsonProperty("is_combinable")
    @Column(name = "is_combinable")
    private Boolean isCombinable = false;

    @JsonProperty("priority")
    @Column(name = "priority")
    private Integer priority = 1;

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
