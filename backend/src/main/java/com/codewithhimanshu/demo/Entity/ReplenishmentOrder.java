package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.Date;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "replenishment_order")
public class ReplenishmentOrder extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String orderNo; // auto-generated
	private String orderType; // auto | manual
	private String orgId; // requesting branch/franchise
	private String orgName;
	private String warehouseId; // source warehouse
	private String warehouseName;

	// Item
	private String itemId;
	private String itemName;
	private String itemCode;
	private String uom;

	// Quantities
	private Double currentStock;
	private Double reorderLevel;
	private Double suggestedQty;
	private Double requestedQty;
	private Double approvedQty;

	// Approval
	private String approvalStatus; // draft | pending | approved | rejected | dispatched
	private String approvedBy;
	@Temporal(TemporalType.TIMESTAMP)
	private Date approvedAt;
	private String approvalNote;

	// Dispatch
	private String dispatchStatus; // pending | dispatched | received
	@Temporal(TemporalType.DATE)
	private Date expectedDate;
	@Temporal(TemporalType.DATE)
	private Date dispatchedDate;

	private String remarks;
	private String priority; // low | medium | high | urgent
}