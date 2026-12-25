package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "inv_onhand_locator_balance", uniqueConstraints = @UniqueConstraint(name = "uq_iolb_key", columnNames = {
		"org_id", "subinventory_id", "locator_id", "item_id", "batch_id" }))
public class InvOnhandLocatorBalance extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "org_id", nullable = false, length = 50)
	private String orgId;

	@Column(name = "subinventory_id", nullable = false)
	private Integer subinventoryId;

	@Column(name = "locator_id", nullable = false)
	private Integer locatorId;

	/** Denormalized locator code for fast display */
	@Column(name = "locator_code", length = 200)
	private String locatorCode;

	/** FK → rn_inventory.item_id (legacy) or product_master.id */
	@Column(name = "item_id", nullable = false)
	private Long itemId;

	@Column(name = "item_code", length = 100)
	private String itemCode;

	@Column(name = "item_name", length = 200)
	private String itemName;

	/** Product master FK (new product model) */
	@Column(name = "product_master_id")
	private Integer productMasterId;

	@Column(name = "batch_id", length = 100)
	private String batchId = "";

	@Column(name = "serial_no", length = 100)
	private String serialNo;

	/** Total on-hand quantity at this locator */
	@Column(name = "qty_on_hand")
	private Double qtyOnHand = 0.0;

	/** Reserved for open sales orders / move orders */
	@Column(name = "qty_reserved")
	private Double qtyReserved = 0.0;

	/** Locked for QC / rule engine blocks */
	@Column(name = "qty_blocked")
	private Double qtyBlocked = 0.0;

	/** Computed: qty_on_hand − qty_reserved − qty_blocked */
	@Column(name = "qty_available")
	private Double qtyAvailable = 0.0;

	@Column(name = "uom", length = 30)
	private String uom;

	@Column(name = "unit_cost")
	private Double unitCost;

	@Column(name = "last_txn_at")
	private LocalDateTime lastTxnAt;

	@Column(name = "status", length = 20)
	private String status = "ACTIVE";

	@PrePersist
	@PreUpdate
	public void recalcAvailable() {
		double oh = qtyOnHand == null ? 0 : qtyOnHand;
		double res = qtyReserved == null ? 0 : qtyReserved;
		double blk = qtyBlocked == null ? 0 : qtyBlocked;
		this.qtyAvailable = Math.max(0, oh - res - blk);
		this.status = (oh <= 0) ? "EMPTY" : "ACTIVE";
	}
}