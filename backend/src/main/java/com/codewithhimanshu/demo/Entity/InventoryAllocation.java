package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "inventory_allocation", uniqueConstraints = @UniqueConstraint(columnNames = { "inventory_id",
		"warehouse_id", "rack_id", "bin_id", "batch_no" }))
public class InventoryAllocation extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	// Link to rn_inventory
	@Column(name = "inventory_id", nullable = false)
	private Long inventoryId;

	@Column(name = "product_id")
	private Long productId;

	@Column(name = "product_name", length = 200)
	private String productName;

	@Column(name = "sku_code", length = 100)
	private String skuCode;

	@Column(name = "warehouse_id", nullable = false)
	private Integer warehouseId;

	@Column(name = "rack_id")
	private Integer rackId;

	@Column(name = "bin_id")
	private Integer binId;

	@Column(name = "zone", length = 50)
	private String zone;

	@Column(name = "batch_no", length = 100)
	private String batchNo;

	@Column(name = "serial_no", length = 100)
	private String serialNo;

	@Column(name = "expiry_date")
	private LocalDate expiryDate;

	@Column(name = "manufacture_date")
	private LocalDate manufactureDate;

	@Column(name = "available_qty")
	private Double availableQty = 0.0;

	@Column(name = "reserved_qty")
	private Double reservedQty = 0.0;

	@Column(name = "blocked_qty")
	private Double blockedQty = 0.0;

	// FIFO | FEFO | LEFO
	@Column(name = "allocation_strategy", length = 20)
	private String allocationStrategy;

	// ACTIVE | EXPIRED | QUARANTINE
	@Column(name = "status", length = 20)
	private String status;
}