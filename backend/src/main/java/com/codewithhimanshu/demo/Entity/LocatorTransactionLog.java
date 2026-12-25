package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "locator_transaction_log", indexes = { @Index(name = "idx_ltl_item", columnList = "item_id"),
		@Index(name = "idx_ltl_locator", columnList = "locator_id"),
		@Index(name = "idx_ltl_ref", columnList = "reference_no"),
		@Index(name = "idx_ltl_txn_dt", columnList = "txn_date") })
public class LocatorTransactionLog extends Extension {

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

	@Column(name = "locator_code", length = 200)
	private String locatorCode;

	@Column(name = "to_locator_id")
	private Integer toLocatorId;

	@Column(name = "to_locator_code", length = 200)
	private String toLocatorCode;

	@Column(name = "item_id", nullable = false)
	private Long itemId;

	@Column(name = "item_code", length = 100)
	private String itemCode;

	@Column(name = "item_name", length = 200)
	private String itemName;

	@Column(name = "batch_id", length = 100)
	private String batchId;

	@Column(name = "serial_no", length = 100)
	private String serialNo;

	@Column(name = "txn_type", nullable = false, length = 50)
	private String txnType;

	@Column(name = "txn_qty", nullable = false)
	private Double txnQty;

	@Column(name = "qty_before")
	private Double qtyBefore;

	@Column(name = "qty_after")
	private Double qtyAfter;

	@Column(name = "uom", length = 30)
	private String uom;

	@Column(name = "unit_cost")
	private Double unitCost;

	@Column(name = "reference_no", length = 100)
	private String referenceNo;

	@Column(name = "remarks", columnDefinition = "TEXT")
	private String remarks;

	@Column(name = "txn_date", nullable = false)
	private LocalDateTime txnDate;

	@Column(name = "performed_by")
	private Long performedBy;
}