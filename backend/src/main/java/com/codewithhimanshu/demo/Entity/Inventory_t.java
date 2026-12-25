package com.codewithhimanshu.demo.Entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.Data;


@Data
@Entity
@Table(name = "rn_inventory")
@JsonIgnoreProperties(ignoreUnknown = true)
public class Inventory_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "org_id", nullable = false)
	private Long orgId;

	// ── Product linkage (new) ─────────────────────────────────────────────────
	@Column(name = "product_master_id")
	private Integer productMasterId; // FK → product_master.id

	@Column(name = "product_variant_id")
	private Integer productVariantId; // FK → product_variant.id (optional)

	@Column(name = "sku_code", length = 100)
	private String skuCode;

	// ── Legacy item fields (kept for backward compat) ─────────────────────────
	@Column(name = "item_id", nullable = false)
	private Long itemId;

	@Column(name = "item_name", length = 200)
	private String itemName;

	@Column(name = "item_code", length = 100)
	private String itemCode;

	// ── Batch / serial / expiry ───────────────────────────────────────────────
	@Column(name = "batch_id", length = 100)
	private String batchId;

	@Column(name = "original_batch_number", length = 100)
	private String originalBatchNumber;

	@Column(name = "serial_no", length = 100)
	private String serialNo;

	@Column(name = "is_serial_controlled")
	private Boolean isSerialControlled = false;

	@Column(name = "expiry_date")
	private LocalDate expiryDate;

	@Column(name = "manufacture_date")
	private LocalDate manufactureDate;

	// ── Quantities ────────────────────────────────────────────────────────────
	@Column(name = "qty")
	private Double qty = 0.0;

	@Column(name = "balance_qty")
	private Double balanceQty = 0.0;

	@Column(name = "reserved_qty")
	private Double reservedQty = 0.0;

	/** Stock locked for QC / blocked by rule engine */
	@Column(name = "blocked_qty")
	private Double blockedQty = 0.0;

	@Column(name = "reorder_level")
	private Double reorderLevel;

	// ── Pricing ───────────────────────────────────────────────────────────────
	@Column(name = "unit_cost")
	private Double unitCost;

	@Column(name = "mrp", precision = 12, scale = 2)
	private BigDecimal mrp;

	// ── UOM ───────────────────────────────────────────────────────────────────
	@Column(name = "uom", length = 30)
	private String uom;

	// ── Location ──────────────────────────────────────────────────────────────
	/** FK → warehouse_master.id */
	@Column(name = "warehouse_id")
	private Integer warehouseId;

	/** FK → rack_master.id */
	@Column(name = "rack_id")
	private Integer rackId;

	/** FK → bin_master.id */
	@Column(name = "bin_id")
	private Integer binId;

	/** Legacy free-text location kept for backward compat */
	@Column(name = "warehouse_location", length = 100)
	private String warehouseLocation;

	// ── Geography ─────────────────────────────────────────────────────────────
	@Column(name = "country", length = 100)
	private String country;

	@Column(name = "state", length = 100)
	private String state;

	@Column(name = "region", length = 100)
	private String region;

	@Column(name = "territory", length = 100)
	private String territory;

	// ── Allocation strategy ───────────────────────────────────────────────────
	/** FIFO | FEFO | LEFO */
	@Column(name = "allocation_strategy", length = 20)
	private String allocationStrategy = "FIFO";

	// ── Misc ──────────────────────────────────────────────────────────────────
	@Column(name = "owner_type", length = 30)
	private String ownerType; // COMPANY | FRANCHISE

	@Column(name = "hsn_code", length = 30)
	private String hsnCode;

	@Column(name = "supplier_id")
	private Long supplierId;

	@Column(name = "grn_id")
	private Long grnId;

	/** ACTIVE | QUARANTINE | EXPIRED | BLOCKED */
	@Column(name = "status", length = 30)
	private String status = "ACTIVE";

	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}