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
@Table(name = "rn_price_list_item")
public class PriceListItem_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@JsonProperty("price_list_id")
	@Column(name = "price_list_id", nullable = false)
	private Long priceListId;

	@JsonProperty("product_id")
	@Column(name = "product_id")
	private Integer productId;

	@JsonProperty("product_name")
	@Column(name = "product_name", length = 200)
	private String productName;

	@JsonProperty("product_code")
	@Column(name = "product_code", length = 100)
	private String productCode;

	@JsonProperty("sku_code")
	@Column(name = "sku_code", length = 100)
	private String skuCode;

	@JsonProperty("sku_id")
	@Column(name = "sku_id")
	private Long skuId;

	@JsonProperty("uom")
	@Column(name = "uom", length = 50)
	private String uom;

	@JsonProperty("description")
	@Column(name = "description", length = 500)
	private String description;

	@JsonProperty("base_price")
	@Column(name = "base_price", precision = 15, scale = 2)
	private BigDecimal basePrice;

	@JsonProperty("cost_price")
	@Column(name = "cost_price", precision = 15, scale = 2)
	private BigDecimal costPrice;

	@JsonProperty("discount_type")
	@Column(name = "discount_type", length = 20)
	private String discountType = "PERCENTAGE";

	@JsonProperty("discount_value")
	@Column(name = "discount_value", precision = 10, scale = 2)
	private BigDecimal discountValue = BigDecimal.ZERO;

	@JsonProperty("final_price")
	@Column(name = "final_price", precision = 15, scale = 2)
	private BigDecimal finalPrice;

	@JsonProperty("min_quantity")
	@Column(name = "min_quantity")
	private Integer minQuantity = 1;

	@JsonProperty("max_quantity")
	@Column(name = "max_quantity")
	private Integer maxQuantity;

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