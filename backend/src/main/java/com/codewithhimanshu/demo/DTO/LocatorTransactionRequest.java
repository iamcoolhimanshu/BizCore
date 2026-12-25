package com.codewithhimanshu.demo.DTO;

import lombok.Data;

@Data
public class LocatorTransactionRequest {

	private String orgId;

	private Integer subinventoryId;

	private Integer locatorId;

	private Integer toSubinventoryId;
	private Integer toLocatorId;

	private Long itemId;
	private String itemCode;
	private String itemName;
	private Integer productMasterId;
	private String batchId;
	private String serialNo;

	private Double qty;
	private String uom;
	private Double unitCost;

	private String txnType;

	private String referenceNo;
	private String remarks;
}