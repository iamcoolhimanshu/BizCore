package com.codewithhimanshu.demo.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LocatorStockSummaryDTO {

	private Integer locatorId;
	private String locatorCode;
	private Integer subinventoryId;
	private String subinventoryCode;
	private String orgId;
	private Long itemId;
	private String itemCode;
	private String itemName;
	private String batchId;
	private Double qtyOnHand;
	private Double qtyReserved;
	private Double qtyBlocked;
	private Double qtyAvailable;
	private String uom;
	private String status;
}