package com.codewithhimanshu.PriceList.service;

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
public class TaxEngine_Service {

	@Autowired
	private ItemTaxMapping_Repository itemTaxMappingRepo;
	@Autowired
	private TaxRuleHeader_Repository taxRuleHeaderRepo;
	@Autowired
	private TaxRuleDetail_Repository taxRuleDetailRepo;
	@Autowired
	private HsnMaster_Repository hsnMasterRepo;
	@Autowired
	private CustomerTaxProfile_Repository customerTaxProfileRepo;
	@Autowired
	private TaxCalculationDetail_Repository taxCalculationDetailRepo;

	public static class TaxResult {
		public BigDecimal taxableAmount = BigDecimal.ZERO;
		public BigDecimal cgstPct = BigDecimal.ZERO;
		public BigDecimal cgstAmount = BigDecimal.ZERO;
		public BigDecimal sgstPct = BigDecimal.ZERO;
		public BigDecimal sgstAmount = BigDecimal.ZERO;
		public BigDecimal igstPct = BigDecimal.ZERO;
		public BigDecimal igstAmount = BigDecimal.ZERO;
		public BigDecimal cessPct = BigDecimal.ZERO;
		public BigDecimal cessAmount = BigDecimal.ZERO;
		public BigDecimal totalTaxAmount = BigDecimal.ZERO;
		public Long taxRuleDetailId;
		public String hsnCode;
		public String source; // ITEM_TAX_MAPPING / TAX_RULE_DETAIL / HSN_DEFAULT / NONE
	}

	/**
	 * Core tax computation for a single order line.
	 *
	 * Step order (matches Tax Engine Logic pseudocode):
	 *  1. Fetch order line (caller passes productId/taxableAmount)
	 *  2. Determine origin state
	 *  3. Determine customer state (from CustomerTaxProfile)
	 *  4. Determine dealer/product HSN
	 *  5. Find matching tax rule (item mapping -> rule detail -> HSN fallback)
	 *  6. Calculate correct tax split
	 *  7. Apply cess/surcharge if applicable
	 *  8. Store tax details
	 */
	public TaxResult calculateTax(Long productId, String hsnCodeHint, Long customerId, String originState,
			BigDecimal taxableAmount, LocalDate onDate) {
		TaxResult result = new TaxResult();
		result.taxableAmount = taxableAmount != null ? taxableAmount : BigDecimal.ZERO;
		LocalDate effectiveDate = onDate != null ? onDate : LocalDate.now();

		// Step 3: customer's registered state (destination state for GST purposes)
		String destState = null;
		Optional<CustomerTaxProfile_t> profile = customerId != null ? customerTaxProfileRepo.findByCustomerId(customerId)
				: Optional.empty();
		if (profile.isPresent()) {
			destState = profile.get().getStateCode();
		}

		// Step 4: resolve HSN — hint from item master if provided, else look up via product's rule detail later
		result.hsnCode = hsnCodeHint;

		TaxRuleDetail_t matchedDetail = null;

		// Step 5a: Item Tax Mapping (direct product -> tax rule header)
		List<ItemTaxMapping_t> mappings = productId != null ? itemTaxMappingRepo.findByProductIdAndIsActiveTrue(productId)
				: java.util.Collections.emptyList();
		if (!mappings.isEmpty()) {
			Long ruleHeaderId = mappings.get(0).getTaxRuleHeaderId();
			matchedDetail = findBestDetail(ruleHeaderId, hsnCodeHint, destState, originState, effectiveDate);
			if (matchedDetail != null)
				result.source = "ITEM_TAX_MAPPING";
		}

		// Step 5b: fallback — scan all active tax rule headers for a matching detail row
		if (matchedDetail == null) {
			List<TaxRuleHeader_t> headers = taxRuleHeaderRepo.findByIsActiveTrueAndEffectiveFromLessThanEqual(effectiveDate);
			for (TaxRuleHeader_t header : headers) {
				if (header.getEffectiveTo() != null && header.getEffectiveTo().isBefore(effectiveDate))
					continue;
				TaxRuleDetail_t d = findBestDetail(header.getId(), hsnCodeHint, destState, originState, effectiveDate);
				if (d != null) {
					matchedDetail = d;
					result.source = "TAX_RULE_DETAIL";
					break;
				}
			}
		}

		// Step 5c: HSN master default rate if still nothing matched
		if (matchedDetail == null && hsnCodeHint != null) {
			Optional<HsnMaster_t> hsn = hsnMasterRepo.findByHsnCodeAndIsActiveTrue(hsnCodeHint);
			if (hsn.isPresent()) {
				HsnMaster_t h = hsn.get();
				BigDecimal totalRate = h.getGstRate() != null ? h.getGstRate() : BigDecimal.ZERO;
				applySplit(result, totalRate, h.getCessRate(), originState, destState);
				result.source = "HSN_DEFAULT";
				finalizeTotals(result);
				return result;
			}
		}

		if (matchedDetail == null) {
			result.source = "NONE";
			return result;
		}

		result.taxRuleDetailId = matchedDetail.getId();

		// Step 6: apply correct split — prefer explicit cgst/sgst/igst columns if present, else derive from total taxRate + state comparison
		if (matchedDetail.getCgstRate() != null || matchedDetail.getSgstRate() != null || matchedDetail.getIgstRate() != null) {
			result.cgstPct = nz(matchedDetail.getCgstRate());
			result.sgstPct = nz(matchedDetail.getSgstRate());
			result.igstPct = nz(matchedDetail.getIgstRate());
		} else {
			applySplit(result, nz(matchedDetail.getTaxRate()), matchedDetail.getCessRate(), originState, destState);
		}
		result.cessPct = nz(matchedDetail.getCessRate());

		finalizeTotals(result);
		return result;
	}

	/** Chooses CGST+SGST (intra-state) or IGST (inter-state) split from a single total GST rate. */
	private void applySplit(TaxResult result, BigDecimal totalRate, BigDecimal cessRate, String originState,
			String destState) {
		boolean sameState = originState != null && destState != null && originState.equalsIgnoreCase(destState);
		if (sameState) {
			BigDecimal half = totalRate.divide(BigDecimal.valueOf(2), 6, RoundingMode.HALF_UP);
			result.cgstPct = half;
			result.sgstPct = half;
			result.igstPct = BigDecimal.ZERO;
		} else {
			result.cgstPct = BigDecimal.ZERO;
			result.sgstPct = BigDecimal.ZERO;
			result.igstPct = totalRate;
		}
		result.cessPct = nz(cessRate);
	}

	private void finalizeTotals(TaxResult result) {
		result.cgstAmount = pctOf(result.taxableAmount, result.cgstPct);
		result.sgstAmount = pctOf(result.taxableAmount, result.sgstPct);
		result.igstAmount = pctOf(result.taxableAmount, result.igstPct);
		result.cessAmount = pctOf(result.taxableAmount, result.cessPct);
		result.totalTaxAmount = result.cgstAmount.add(result.sgstAmount).add(result.igstAmount).add(result.cessAmount)
				.setScale(4, RoundingMode.HALF_UP);
	}

	private BigDecimal pctOf(BigDecimal base, BigDecimal pct) {
		if (base == null || pct == null)
			return BigDecimal.ZERO;
		return base.multiply(pct).divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
	}

	private BigDecimal nz(BigDecimal v) {
		return v != null ? v : BigDecimal.ZERO;
	}

	/** Finds the highest-priority active detail row under a header matching HSN/state context, else the highest-priority unconditional row. */
	private TaxRuleDetail_t findBestDetail(Long taxRuleHeaderId, String hsnCode, String destState, String originState,
			LocalDate onDate) {
		List<TaxRuleDetail_t> details = taxRuleDetailRepo
				.findByTaxRuleHeaderIdAndIsActiveTrueOrderByPriorityDesc(taxRuleHeaderId);
		if (details.isEmpty())
			return null;

		return details.stream()
				.filter(d -> d.getHsnCode() == null || hsnCode == null || d.getHsnCode().equalsIgnoreCase(hsnCode))
				.filter(d -> d.getDestState() == null || destState == null || d.getDestState().equalsIgnoreCase(destState))
				.filter(d -> d.getOriginState() == null || originState == null
						|| d.getOriginState().equalsIgnoreCase(originState))
				.max(Comparator.comparing(d -> d.getPriority() != null ? d.getPriority() : 0))
				.orElse(details.get(0));
	}

	/** Persists a computed tax result against an order/line for audit (Tax Calculation Detail table). */
	public TaxCalculationDetail_t persist(Long orderId, Long orderLineId, TaxResult r, Long accountId) {
		TaxCalculationDetail_t row = new TaxCalculationDetail_t();
		row.setOrderId(orderId);
		row.setOrderLineId(orderLineId);
		row.setTaxRuleDetailId(r.taxRuleDetailId);
		row.setTaxableAmount(r.taxableAmount);
		row.setCgstPct(r.cgstPct);
		row.setCgstAmount(r.cgstAmount);
		row.setSgstPct(r.sgstPct);
		row.setSgstAmount(r.sgstAmount);
		row.setIgstPct(r.igstPct);
		row.setIgstAmount(r.igstAmount);
		row.setCessPct(r.cessPct);
		row.setCessAmount(r.cessAmount);
		row.setTotalTaxAmount(r.totalTaxAmount);
		row.setAccountId(accountId);
		return taxCalculationDetailRepo.save(row);
	}
}
