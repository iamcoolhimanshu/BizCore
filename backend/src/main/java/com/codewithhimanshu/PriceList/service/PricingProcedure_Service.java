package com.codewithhimanshu.PriceList.service;

import com.codewithhimanshu.PriceList.dto.PricingCalcRequest;
import com.codewithhimanshu.PriceList.dto.PricingCalcResponse;
import com.codewithhimanshu.PriceList.entity.*;
import com.codewithhimanshu.PriceList.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class PricingProcedure_Service {

	private static final String COND_BASE_PRICE = "BASE_PRICE";
	private static final String COND_DISCOUNT = "DISCOUNT";

	@Autowired
	private PriceListItem_Repository priceListItemRepo;
	@Autowired
	private PricingConditionHeader_Repository conditionHeaderRepo;
	@Autowired
	private PricingConditionDetail_Repository conditionDetailRepo;
	@Autowired
	private SchemeMaster_Repository schemeMasterRepo;
	@Autowired
	private SchemeRate_Repository schemeRateRepo;
	@Autowired
	private FreeGoods_Repository freeGoodsRepo;
	@Autowired
	private OrderDiscount_Repository orderDiscountRepo;
	@Autowired
	private PromotionCalendar_Repository promotionCalendarRepo;
	@Autowired
	private TaxEngine_Service taxEngineService;

	public PricingCalcResponse calculate(PricingCalcRequest request) {
		PricingCalcResponse response = new PricingCalcResponse();
		LocalDate onDate = request.getOrderDate() != null ? request.getOrderDate() : LocalDate.now();
		BigDecimal orderSubtotal = BigDecimal.ZERO;
		BigDecimal orderTaxTotal = BigDecimal.ZERO;

		for (PricingCalcRequest.PricingCalcLine line : request.getLines()) {
			PricingCalcResponse.LineResult lineResult = new PricingCalcResponse.LineResult();
			lineResult.setLineId(line.getLineId());
			lineResult.setProductId(line.getProductId());
			lineResult.setQuantity(line.getQuantity());

			// Step 1: Base price
			BigDecimal basePrice = resolveBasePrice(line, request);
			lineResult.setBasePrice(basePrice);
			BigDecimal currentPrice = basePrice;

			PricingCalcResponse.AppliedStep baseStep = new PricingCalcResponse.AppliedStep();
			baseStep.setConditionType(COND_BASE_PRICE);
			baseStep.setSource("PRICE_LIST");
			baseStep.setCalculationType("FIXED_AMOUNT");
			baseStep.setRate(basePrice);
			baseStep.setAmount(basePrice);
			baseStep.setResultingPrice(currentPrice);
			lineResult.getSteps().add(baseStep);

			// Step 2: Condition records (customer/product specific scale pricing)
			currentPrice = applyConditionRecords(request, line, onDate, currentPrice, lineResult);

			// Step 3: Scheme-based quantity/value discount
			currentPrice = applySchemes(request, line, onDate, currentPrice, lineResult);

			// Step 4: Free goods evaluation (does not change price, adds free lines)
			applyFreeGoods(line, onDate, lineResult);

			BigDecimal lineTotal = currentPrice
					.multiply(line.getQuantity() != null ? line.getQuantity() : BigDecimal.ONE)
					.setScale(2, RoundingMode.HALF_UP);
			lineResult.setNetPrice(currentPrice.setScale(2, RoundingMode.HALF_UP));
			lineResult.setLineTotal(lineTotal);
			orderSubtotal = orderSubtotal.add(lineTotal);

			// Step 6: Tax Engine — GST split (CGST+SGST vs IGST) on the taxable
			// (post-discount) line value
			TaxEngine_Service.TaxResult taxResult = taxEngineService.calculateTax(line.getProductId(),
					line.getHsnCode(), request.getCustomerId(), request.getOriginState(), lineTotal, onDate);

			PricingCalcResponse.AppliedStep taxStep = new PricingCalcResponse.AppliedStep();
			taxStep.setConditionType("TAX");
			taxStep.setSource(taxResult.source);
			taxStep.setSourceId(taxResult.taxRuleDetailId);
			taxStep.setCalculationType(
					taxResult.igstPct.signum() > 0 ? "IGST" : (taxResult.cgstPct.signum() > 0 ? "CGST+SGST" : "NONE"));
			taxStep.setRate(
					taxResult.igstPct.signum() > 0 ? taxResult.igstPct : taxResult.cgstPct.add(taxResult.sgstPct));
			taxStep.setAmount(taxResult.totalTaxAmount);
			taxStep.setResultingPrice(lineTotal.add(taxResult.totalTaxAmount).setScale(2, RoundingMode.HALF_UP));
			lineResult.getSteps().add(taxStep);

			lineResult.setTaxableAmount(lineTotal);
			lineResult.setCgstAmount(taxResult.cgstAmount.setScale(2, RoundingMode.HALF_UP));
			lineResult.setSgstAmount(taxResult.sgstAmount.setScale(2, RoundingMode.HALF_UP));
			lineResult.setIgstAmount(taxResult.igstAmount.setScale(2, RoundingMode.HALF_UP));
			lineResult.setCessAmount(taxResult.cessAmount.setScale(2, RoundingMode.HALF_UP));
			lineResult.setTaxAmount(taxResult.totalTaxAmount.setScale(2, RoundingMode.HALF_UP));
			lineResult.setGrossTotal(lineTotal.add(taxResult.totalTaxAmount).setScale(2, RoundingMode.HALF_UP));

			orderTaxTotal = orderTaxTotal.add(taxResult.totalTaxAmount);

			response.getLines().add(lineResult);
		}

		response.setOrderSubtotal(orderSubtotal.setScale(2, RoundingMode.HALF_UP));

		// Step 5: Order-level discount + promotion calendar
		BigDecimal orderDiscount = applyOrderDiscount(request, onDate, orderSubtotal, response);
		response.setOrderDiscountAmount(orderDiscount.setScale(2, RoundingMode.HALF_UP));

		response.setOrderTaxAmount(orderTaxTotal.setScale(2, RoundingMode.HALF_UP));

		// Step 7: Round off (net invoice = subtotal - order discount + tax, rounded to
		// nearest rupee)
		BigDecimal preRoundTotal = orderSubtotal.subtract(orderDiscount).add(orderTaxTotal);
		BigDecimal roundedTotal = preRoundTotal.setScale(0, RoundingMode.HALF_UP);
		response.setRoundOffAmount(roundedTotal.subtract(preRoundTotal).setScale(2, RoundingMode.HALF_UP));
		response.setOrderTotal(roundedTotal.setScale(2, RoundingMode.HALF_UP));

		return response;
	}

	private BigDecimal resolveBasePrice(PricingCalcRequest.PricingCalcLine line, PricingCalcRequest request) {
		List<PricingConditionHeader_t> headers = conditionHeaderRepo
				.findByConditionTypeAndProductIdAndIsActiveTrueAndValidFromLessThanEqual(COND_BASE_PRICE,
						line.getProductId(), request.getOrderDate() != null ? request.getOrderDate() : LocalDate.now());
		if (!headers.isEmpty()) {
			List<PricingConditionDetail_t> details = conditionDetailRepo
					.findByConditionHeaderIdOrderByScaleFromQtyAsc(headers.get(0).getId());
			BigDecimal match = findScaleMatch(details, line.getQuantity());
			if (match != null)
				return match;
		}
		if (line.getBasePrice() != null)
			return line.getBasePrice();
		return BigDecimal.ZERO;
	}

	private BigDecimal applyConditionRecords(PricingCalcRequest request, PricingCalcRequest.PricingCalcLine line,
			LocalDate onDate, BigDecimal currentPrice, PricingCalcResponse.LineResult lineResult) {
		List<PricingConditionHeader_t> headers;
		if (request.getCustomerId() != null) {
			headers = conditionHeaderRepo
					.findByConditionTypeAndCustomerIdAndProductIdAndIsActiveTrueAndValidFromLessThanEqualAndValidToGreaterThanEqual(
							COND_DISCOUNT, request.getCustomerId(), line.getProductId(), onDate, onDate);
		} else {
			headers = conditionHeaderRepo.findByConditionTypeAndProductIdAndIsActiveTrue(COND_DISCOUNT,
					line.getProductId());
		}
		if (headers.isEmpty())
			return currentPrice;

		List<PromotionCalendar_t> activePromos = promotionCalendarRepo
				.findByIsActiveTrueAndStartDateLessThanEqualAndEndDateGreaterThanEqual(onDate, onDate);

		PricingConditionHeader_t header = headers.stream()
				.max(Comparator.comparing(h -> effectivePriority(h.getId(), h.getPriority(), activePromos)))
				.orElse(headers.get(0));

		boolean promoApplied = activePromos.stream()
				.anyMatch(p -> p.getConditionHeaderId() != null && p.getConditionHeaderId().equals(header.getId()));

		List<PricingConditionDetail_t> details = conditionDetailRepo
				.findByConditionHeaderIdOrderByScaleFromQtyAsc(header.getId());
		PricingConditionDetail_t matched = findMatchingSlab(details, line.getQuantity());
		if (matched == null)
			return currentPrice;

		BigDecimal newPrice = applyRate(currentPrice, matched.getCalculationType(), matched.getRate());

		PricingCalcResponse.AppliedStep step = new PricingCalcResponse.AppliedStep();
		step.setConditionType(COND_DISCOUNT);
		step.setSource(promoApplied ? "CONDITION_RECORD_PROMO" : "CONDITION_RECORD");
		step.setSourceId(header.getId());
		step.setCalculationType(matched.getCalculationType());
		step.setRate(matched.getRate());
		step.setAmount(currentPrice.subtract(newPrice));
		step.setResultingPrice(newPrice);
		lineResult.getSteps().add(step);

		return newPrice;
	}

	private int effectivePriority(Long headerId, Integer basePriority, List<PromotionCalendar_t> activePromos) {
		int priority = basePriority != null ? basePriority : 0;
		boolean promoted = activePromos.stream()
				.anyMatch(p -> p.getConditionHeaderId() != null && p.getConditionHeaderId().equals(headerId));
		return promoted ? priority + 1000 : priority;
	}

	private BigDecimal applySchemes(PricingCalcRequest request, PricingCalcRequest.PricingCalcLine line,
			LocalDate onDate, BigDecimal currentPrice, PricingCalcResponse.LineResult lineResult) {
		List<SchemeMaster_t> schemes = schemeMasterRepo.findByIsActiveTrueAndValidFromLessThanEqualAndProductId(onDate,
				line.getProductId());
		if (schemes.isEmpty())
			return currentPrice;

		List<PromotionCalendar_t> activePromos = promotionCalendarRepo
				.findByIsActiveTrueAndStartDateLessThanEqualAndEndDateGreaterThanEqual(onDate, onDate);

		SchemeMaster_t scheme = schemes.stream().filter(s -> s.getValidTo() == null || !s.getValidTo().isBefore(onDate))
				.filter(s -> s.getCustomerId() == null || s.getCustomerId().equals(request.getCustomerId()))
				.max(Comparator.comparing(s -> effectiveSchemePriority(s.getId(), s.getPriority(), activePromos)))
				.orElse(null);
		if (scheme == null)
			return currentPrice;

		boolean promoApplied = activePromos.stream()
				.anyMatch(p -> p.getSchemeId() != null && p.getSchemeId().equals(scheme.getId()));

		List<SchemeRate_t> rates = schemeRateRepo.findBySchemeIdOrderBySlabFromAsc(scheme.getId());
		BigDecimal qty = line.getQuantity() != null ? line.getQuantity() : BigDecimal.ZERO;
		SchemeRate_t matched = rates.stream().filter(r -> qty.compareTo(r.getSlabFrom()) >= 0
				&& (r.getSlabTo() == null || qty.compareTo(r.getSlabTo()) <= 0)).findFirst().orElse(null);
		if (matched == null)
			return currentPrice;

		BigDecimal newPrice = applyRate(currentPrice, matched.getDiscountType(), matched.getDiscountValue());

		PricingCalcResponse.AppliedStep step = new PricingCalcResponse.AppliedStep();
		step.setConditionType("SCHEME_DISCOUNT");
		step.setSource(promoApplied ? "SCHEME_PROMO" : "SCHEME");
		step.setSourceId(scheme.getId());
		step.setCalculationType(matched.getDiscountType());
		step.setRate(matched.getDiscountValue());
		step.setAmount(currentPrice.subtract(newPrice));
		step.setResultingPrice(newPrice);
		lineResult.getSteps().add(step);

		return newPrice;
	}

	private int effectiveSchemePriority(Long schemeId, Integer basePriority, List<PromotionCalendar_t> activePromos) {
		int priority = basePriority != null ? basePriority : 0;
		boolean promoted = activePromos.stream()
				.anyMatch(p -> p.getSchemeId() != null && p.getSchemeId().equals(schemeId));
		return promoted ? priority + 1000 : priority;
	}

	private void applyFreeGoods(PricingCalcRequest.PricingCalcLine line, LocalDate onDate,
			PricingCalcResponse.LineResult lineResult) {
		List<FreeGoods_t> rules = freeGoodsRepo
				.findByBuyProductIdAndIsActiveTrueAndValidFromLessThanEqual(line.getProductId(), onDate);
		if (rules.isEmpty())
			return;

		BigDecimal qty = line.getQuantity() != null ? line.getQuantity() : BigDecimal.ZERO;
		for (FreeGoods_t rule : rules) {
			if (rule.getValidTo() != null && rule.getValidTo().isBefore(onDate))
				continue;
			if (rule.getBuyQty() == null || rule.getBuyQty().compareTo(BigDecimal.ZERO) <= 0)
				continue;
			BigDecimal multiples = qty.divideToIntegralValue(rule.getBuyQty());
			if (multiples.compareTo(BigDecimal.ZERO) <= 0)
				continue;
			BigDecimal freeQty = multiples.multiply(rule.getFreeQty());
			if (rule.getMaxFreeQty() != null && freeQty.compareTo(rule.getMaxFreeQty()) > 0)
				freeQty = rule.getMaxFreeQty();

			PricingCalcResponse.FreeGoodResult fg = new PricingCalcResponse.FreeGoodResult();
			fg.setFreeProductId(rule.getFreeProductId());
			fg.setFreeQty(freeQty);
			fg.setSourceSchemeId(rule.getSchemeId());
			lineResult.getFreeGoods().add(fg);
		}
	}

	private BigDecimal applyOrderDiscount(PricingCalcRequest request, LocalDate onDate, BigDecimal orderSubtotal,
			PricingCalcResponse response) {
		List<OrderDiscount_t> candidates;
		if (request.getCustomerId() != null) {
			candidates = orderDiscountRepo
					.findByIsActiveTrueAndCustomerIdAndValidFromLessThanEqualOrderByMinOrderValueDesc(
							request.getCustomerId(), onDate);
		} else {
			candidates = orderDiscountRepo.findByIsActiveTrueAndValidFromLessThanEqualOrderByMinOrderValueDesc(onDate);
		}

		Optional<OrderDiscount_t> matched = candidates.stream()
				.filter(d -> d.getValidTo() == null || !d.getValidTo().isBefore(onDate))
				.filter(d -> orderSubtotal.compareTo(d.getMinOrderValue()) >= 0)
				.filter(d -> d.getMaxOrderValue() == null || orderSubtotal.compareTo(d.getMaxOrderValue()) <= 0)
				.findFirst();

		if (!matched.isPresent())
			return BigDecimal.ZERO;

		OrderDiscount_t d = matched.get();
		BigDecimal discountAmount;
		if ("PERCENTAGE".equalsIgnoreCase(d.getDiscountType())) {
			discountAmount = orderSubtotal.multiply(d.getDiscountValue()).divide(BigDecimal.valueOf(100), 4,
					RoundingMode.HALF_UP);
		} else {
			discountAmount = d.getDiscountValue();
		}

		PricingCalcResponse.AppliedStep step = new PricingCalcResponse.AppliedStep();
		step.setConditionType("ORDER_DISCOUNT");
		step.setSource("ORDER_DISCOUNT");
		step.setSourceId(d.getId());
		step.setCalculationType(d.getDiscountType());
		step.setRate(d.getDiscountValue());
		step.setAmount(discountAmount);
		step.setResultingPrice(orderSubtotal.subtract(discountAmount));
		response.getOrderLevelSteps().add(step);

		return discountAmount;
	}

	private PricingConditionDetail_t findMatchingSlab(List<PricingConditionDetail_t> details, BigDecimal quantity) {
		if (details == null || quantity == null)
			return null;
		return details.stream()
				.filter(d -> quantity.compareTo(d.getScaleFromQty()) >= 0
						&& (d.getScaleToQty() == null || quantity.compareTo(d.getScaleToQty()) <= 0))
				.findFirst().orElse(null);
	}

	private BigDecimal findScaleMatch(List<PricingConditionDetail_t> details, BigDecimal quantity) {
		PricingConditionDetail_t d = findMatchingSlab(details, quantity);
		return d != null ? d.getRate() : null;
	}

	private BigDecimal applyRate(BigDecimal currentPrice, String calculationType, BigDecimal rate) {
		if (rate == null)
			return currentPrice;
		if ("PERCENTAGE".equalsIgnoreCase(calculationType)) {
			BigDecimal pct = rate.divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
			return currentPrice.subtract(currentPrice.multiply(pct)).setScale(4, RoundingMode.HALF_UP);
		} else if ("FIXED_AMOUNT".equalsIgnoreCase(calculationType)) {
			return currentPrice.subtract(rate).setScale(4, RoundingMode.HALF_UP);
		} else if ("PER_UNIT".equalsIgnoreCase(calculationType)) {
			return currentPrice.subtract(rate).setScale(4, RoundingMode.HALF_UP);
		}
		return currentPrice;
	}
}