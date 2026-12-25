package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.Date;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "stock_transfer")
public class StockTransfer extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String transferNo; // auto-generated
	private String transferType; // branch-to-branch | warehouse-to-branch | branch-to-warehouse

	// Source
	private String sourceOrgId;
	private String sourceOrgName;
	private String sourceWarehouseId;
	private String sourceWarehouseName;

	// Destination
	private String destOrgId;
	private String destOrgName;
	private String destWarehouseId;
	private String destWarehouseName;

	// Item
	private String itemId;
	private String itemName;
	private String itemCode;
	private String batchNo;
	private String uom;

	// Quantities
	private Double requestedQty;
	private Double dispatchedQty;
	private Double receivedQty;
	private Double shortageQty;

	// Workflow status
	private String status; // draft | requested | approved | dispatched | in-transit | received | cancelled

	// Dates
	@Temporal(TemporalType.DATE)
	private Date requestDate;
	@Temporal(TemporalType.DATE)
	private Date expectedDate;
	@Temporal(TemporalType.TIMESTAMP)
	private Date dispatchedAt;
	@Temporal(TemporalType.TIMESTAMP)
	private Date receivedAt;

	// People
	private String requestedBy;
	private String approvedBy;
	private String dispatchedBy;
	private String receivedBy;

	// Logistics
	private String vehicleNo;
	private String driverName;
	private String trackingRef;
	private String remarks;
}