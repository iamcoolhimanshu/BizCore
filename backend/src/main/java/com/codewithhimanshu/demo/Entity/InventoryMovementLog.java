package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "inventory_movement_log")
public class InventoryMovementLog {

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

	@Column(name = "batch_no", length = 100)
	private String batchNo;

	// GRN | PUTAWAY | BIN_ALLOCATION | PICK | PACK | DISPATCH
	// TRANSFER_IN | TRANSFER_OUT | ADJUSTMENT | RETURN | CYCLE_COUNT
	@Column(name = "movement_type", length = 50)
	private String movementType;

	@Column(name = "from_warehouse_id")
	private Integer fromWarehouseId;

	@Column(name = "from_rack_id")
	private Integer fromRackId;

	@Column(name = "from_bin_id")
	private Integer fromBinId;

	@Column(name = "to_warehouse_id")
	private Integer toWarehouseId;

	@Column(name = "to_rack_id")
	private Integer toRackId;

	@Column(name = "to_bin_id")
	private Integer toBinId;

	@Column(name = "qty")
	private Double qty;

	@Column(name = "reference_no", length = 100)
	private String referenceNo;

	@Column(name = "performed_by", length = 200)
	private String performedBy;

	@Column(name = "remarks", length = 500)
	private String remarks;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}