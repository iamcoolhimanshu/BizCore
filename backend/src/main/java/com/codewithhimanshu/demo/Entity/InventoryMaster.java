package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity(name = "DemoInventoryMaster")
@Table(name = "inventory_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class InventoryMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "product_id")
	private Integer productId;

	@Column(name = "variant_id")
	private Integer variantId;

	@Column(name = "warehouse_id")
	private Integer warehouseId;

	@Column(name = "available_qty")
	private Integer availableQty;

	@Column(name = "reserved_qty")
	private Integer reservedQty;

	@Column(name = "reorder_level")
	private Integer reorderLevel;

	@Column(name = "safety_stock")
	private Integer safetyStock;

	private String status;
}