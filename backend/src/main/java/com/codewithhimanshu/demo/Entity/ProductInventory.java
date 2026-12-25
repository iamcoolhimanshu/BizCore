package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_inventory")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductInventory extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "variant_id")
	private Integer variantId;

	@Column(name = "warehouse_id")
	private Integer warehouseId;

	@Column(name = "quantity_available")
	private Integer quantityAvailable;

	@Column(name = "reserved_quantity")
	private Integer reservedQuantity;

	@Column(name = "reorder_level")
	private Integer reorderLevel;

}