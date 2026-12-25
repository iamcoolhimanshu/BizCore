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
@Table(name = "stock_expiry_tracker")
public class StockExpiryTracker {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "inventory_id")
	private Long inventoryId;

	@Column(name = "allocation_id")
	private Long allocationId;

	@Column(name = "product_id")
	private Long productId;

	@Column(name = "product_name", length = 200)
	private String productName;

	@Column(name = "sku_code", length = 100)
	private String skuCode;

	@Column(name = "batch_no", length = 100)
	private String batchNo;

	@Column(name = "warehouse_id")
	private Integer warehouseId;

	@Column(name = "rack_id")
	private Integer rackId;

	@Column(name = "bin_id")
	private Integer binId;

	@Column(name = "expiry_date")
	private LocalDate expiryDate;

	@Column(name = "manufacture_date")
	private LocalDate manufactureDate;

	@Column(name = "qty")
	private Double qty;

	// ACTIVE | EXPIRING_SOON | EXPIRED | DISPOSED | WRITTEN_OFF
	@Column(name = "status", length = 30)
	private String status;

	// days before expiry when alert was triggered
	@Column(name = "alert_days_before")
	private Integer alertDaysBefore;

	@Column(name = "alert_sent")
	private Boolean alertSent = false;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}