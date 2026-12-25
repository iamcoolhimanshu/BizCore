package com.codewithhimanshu.PriceList.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Data
public class PricingCalcResponse {
	private List<LineResult> lines = new ArrayList<>();
	private BigDecimal orderSubtotal = BigDecimal.ZERO;
	private BigDecimal orderDiscountAmount = BigDecimal.ZERO;
	private BigDecimal orderTaxAmount = BigDecimal.ZERO;
	private BigDecimal roundOffAmount = BigDecimal.ZERO;
	private BigDecimal orderTotal = BigDecimal.ZERO;
	private List<AppliedStep> orderLevelSteps = new ArrayList<>();

	@Data
	public static class LineResult {
		private Long lineId;
		private Long productId;
		private BigDecimal quantity;
		private BigDecimal basePrice;
		private BigDecimal netPrice;
		private BigDecimal lineTotal;
		private BigDecimal taxableAmount;
		private BigDecimal cgstAmount;
		private BigDecimal sgstAmount;
		private BigDecimal igstAmount;
		private BigDecimal cessAmount;
		private BigDecimal taxAmount;
		private BigDecimal grossTotal;
		private List<AppliedStep> steps = new ArrayList<>();
		private List<FreeGoodResult> freeGoods = new ArrayList<>();
	}

	@Data
	public static class AppliedStep {
		private String conditionType;
		private String source;
		private Long sourceId;
		private String calculationType;
		private BigDecimal rate;
		private BigDecimal amount;
		private BigDecimal resultingPrice;
	}

	@Data
	public static class FreeGoodResult {
		private Long freeProductId;
		private BigDecimal freeQty;
		private Long sourceSchemeId;
	}
}
