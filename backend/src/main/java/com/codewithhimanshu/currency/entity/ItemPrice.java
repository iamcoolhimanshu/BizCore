package com.codewithhimanshu.currency.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_item_price",
       uniqueConstraints = @UniqueConstraint(
           name = "UK_item_currency_account",
           columnNames = {"item_id", "currency_code", "account_id"}
       ))
public class ItemPrice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** References Product.id — accepts both "item_id" (snake) and "itemId" (camel) */
    @JsonProperty("item_id")
    @JsonAlias("itemId")
    @Column(name = "item_id", nullable = false)
    private Integer itemId;

    /** Accepts both "item_name" and "itemName" */
    @JsonProperty("item_name")
    @JsonAlias("itemName")
    @Column(name = "item_name", length = 200)
    private String itemName;

    @JsonProperty("currency_code")
    @JsonAlias("currencyCode")
    @Column(name = "currency_code", nullable = false, length = 3)
    private String currencyCode;

    @JsonProperty("price")
    @Column(name = "price", nullable = false, precision = 18, scale = 2)
    private BigDecimal price;


    @JsonProperty("is_default")
    @JsonAlias({"isDefault", "is_default"})
    @Column(name = "is_default")
    private Boolean isDefault = false;

    @JsonProperty("account_id")
    @JsonAlias("accountId")
    @Column(name = "account_id")
    private Long accountId;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}