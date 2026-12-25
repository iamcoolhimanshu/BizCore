package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "stock_recommendation")
public class StockRecommendation {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "inventory_id")
	private Long inventoryId;

	@Column(name = "product_id")
	private Long productId;

	@Column(name = "product_name", length = 200)
	private String productName;

	@Column(name = "sku_code", length = 100)
	private String skuCode;

	@Column(name = "warehouse_id")
	private Integer warehouseId;

	@Column(name = "warehouse_name", length = 200)
	private String warehouseName;

	/** Current quantity at time of recommendation */
	@Column(name = "current_qty")
	private Double currentQty;

	@Column(name = "reorder_level")
	private Double reorderLevel;

	/** Suggested order quantity = reorderLevel * 2 or rule-engine-driven */
	@Column(name = "recommended_qty")
	private Double recommendedQty;

	/** AUTO_REORDER | EXPIRY_REPLACE | DEAD_STOCK_CLEAR | MANUAL */
	@Column(name = "recommendation_type", length = 50)
	private String recommendationType;

	@Column(name = "reason", length = 500)
	private String reason;

	/** OPEN | ACTIONED | DISMISSED | AUTO_PO_CREATED */
	@Column(name = "status", length = 30)
	private String status = "OPEN";

	/** Set when a PO is auto-created from this recommendation */
	@Column(name = "po_id")
	private Long poId;

	@Column(name = "actioned_by")
	private Long actionedBy;

	@Column(name = "actioned_at")
	private LocalDateTime actionedAt;

	@Column(name = "valid_till")
	private LocalDate validTill;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}