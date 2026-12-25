package com.codewithhimanshu.tax.service;

import com.codewithhimanshu.customer.entity.Customer;
import com.codewithhimanshu.customer.repository.CustomerRepository;
import com.codewithhimanshu.demo.Entity.Product;
import com.codewithhimanshu.demo.Repository.ProductRepository;
import com.codewithhimanshu.tax.dto.*;
import com.codewithhimanshu.tax.entity.*;
import com.codewithhimanshu.tax.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

/**
 * Enterprise Dynamic Tax Calculation Engine.
 *
 * Provides centralized, mathematically exact, and explainable tax determination & calculation
 * across all SureCRM business modules (Receivable Invoice, Payable Invoice, Sales Order, Purchase Order, Service).
 *
 * Supports:
 * 1. 5-Tier Deterministic Tax Rule Priority (Product -> Category -> Party -> Module -> Default)
 * 2. Product-Level Tax Attributes & Point-in-Time Effective Dates
 * 3. Multi-Line Invoice Tax Calculation & Aggregation
 * 4. Intra-state (CGST+SGST), UTGST (CGST+UTGST), Inter-state (IGST), Export & SEZ
 * 5. Forward (Tax-Exclusive) and Reverse (Tax-Inclusive) base calculation
 * 6. Odd-Paisa Safe Split Reconciliation
 * 7. Snapshot Audit Persistence & Central ARE Component Integration
 */
@Slf4j
@Service
public class TaxCalculationService {

    private static final Set<String> UNION_TERRITORIES = new HashSet<>(Arrays.asList(
            "AN", "ANDAMAN AND NICOBAR ISLANDS", "ANDAMAN & NICOBAR",
            "CH", "CHANDIGARH",
            "DN", "DD", "DADRA AND NAGAR HAVELI AND DAMAN AND DIU",
            "LA", "LADAKH",
            "LD", "LAKSHADWEEP"
    ));

    @Autowired private TaxConfigurationService configService;
    @Autowired private TaxCodeRepository taxCodeRepo;
    @Autowired private TaxRateRepository taxRateRepo;
    @Autowired private TaxComponentRepository taxComponentRepo;
    @Autowired private TaxJurisdictionRepository taxJurisdictionRepo;
    @Autowired private TaxRuleRepository taxRuleRepo;
    @Autowired private TaxExemptionRepository taxExemptionRepo;
    @Autowired private TaxAccountingMappingRepository taxAccountingMappingRepo;
    @Autowired private TaxCalculationSnapshotRepository snapshotRepo;
    @Autowired(required = false) private CustomerRepository customerRepo;
    @Autowired(required = false) private ProductRepository productRepo;

    /**
     * Primary entry point for tax calculation.
     * Automatically branches to Multi-Line Invoice calculation when lineItems are provided.
     */
    @Transactional
    public TaxCalculationResponseDto calculateTax(TaxCalculationRequestDto req) {
        if (req == null) {
            return TaxCalculationResponseDto.builder()
                    .success(false)
                    .message("Tax calculation request cannot be null")
                    .build();
        }

        // Multi-line invoice calculation
        if (req.getLineItems() != null && !req.getLineItems().isEmpty()) {
            return calculateInvoiceTax(req);
        }

        // Single-line calculation
        Long accId = req.getAccountId() != null ? req.getAccountId() : configService.resolveAccountId();
        String placeOfSupplyType = resolvePlaceOfSupplyType(accId, req);
        TaxCalculationResponseDto response = calculateSingleLineTax(accId, req, placeOfSupplyType);

        if (req.getTransactionId() != null && req.getModule() != null) {
            persistSnapshot(accId, req, response);
        }

        return response;
    }

    /**
     * Calculates tax for multi-line transactions (e.g. Invoices, Orders).
     * Calculates each line independently according to its own product/category rules,
     * and aggregates invoice totals, GST components, and ARE COA mappings.
     */
    @Transactional
    public TaxCalculationResponseDto calculateInvoiceTax(TaxCalculationRequestDto req) {
        Long accId = req.getAccountId() != null ? req.getAccountId() : configService.resolveAccountId();
        LocalDate txDate = req.getTransactionDate() != null ? req.getTransactionDate() : LocalDate.now();
        String placeOfSupplyType = resolvePlaceOfSupplyType(accId, req);

        List<TaxCalculationLineResultDto> lineResults = new ArrayList<>();
        BigDecimal totalTaxable = BigDecimal.ZERO;
        BigDecimal totalTax = BigDecimal.ZERO;
        BigDecimal totalFinal = BigDecimal.ZERO;
        BigDecimal totalCgst = BigDecimal.ZERO;
        BigDecimal totalSgst = BigDecimal.ZERO;
        BigDecimal totalUtgst = BigDecimal.ZERO;
        BigDecimal totalIgst = BigDecimal.ZERO;
        BigDecimal totalCess = BigDecimal.ZERO;

        Map<String, TaxComponentBreakdownDto> aggregatedComponents = new LinkedHashMap<>();
        Set<String> distinctTaxCodes = new LinkedHashSet<>();
        boolean anyRcm = false;
        boolean allExempt = true;

        int index = 1;
        for (TaxCalculationLineItemDto line : req.getLineItems()) {
            TaxCalculationRequestDto singleReq = TaxCalculationRequestDto.builder()
                    .accountId(accId)
                    .module(req.getModule())
                    .transactionType(req.getTransactionType())
                    .transactionId(req.getTransactionId())
                    .transactionNumber(req.getTransactionNumber())
                    .transactionDate(txDate)
                    .customerId(req.getCustomerId())
                    .supplierId(req.getSupplierId())
                    .originCountry(req.getOriginCountry())
                    .originState(req.getOriginState())
                    .destCountry(req.getDestCountry())
                    .destState(req.getDestState())
                    .placeOfSupply(req.getPlaceOfSupply())
                    // Line specific parameters
                    .productId(line.getProductId())
                    .productCode(line.getProductCode())
                    .itemCategory(line.getItemCategory())
                    .hsnSacCode(line.getHsnSacCode())
                    .taxCategory(line.getTaxCategory())
                    .requestedTaxCode(line.getRequestedTaxCode())
                    .quantity(line.getQuantity())
                    .unitPrice(line.getUnitPrice())
                    .rawAmount(line.getRawAmount())
                    .discountAmount(line.getDiscountAmount())
                    .freightAmount(line.getFreightAmount())
                    .additionalCharges(line.getAdditionalCharges())
                    .taxableAmount(line.getTaxableAmount())
                    .isTaxInclusive(line.getIsTaxInclusive() != null ? line.getIsTaxInclusive() : req.getIsTaxInclusive())
                    .build();

            TaxCalculationResponseDto lineRes = calculateSingleLineTax(accId, singleReq, placeOfSupplyType);

            // Handle line-level override if specified and permitted
            if (Boolean.TRUE.equals(line.getTaxOverrideAllowed()) && line.getTaxOverrideRate() != null) {
                lineRes = applyRateOverride(lineRes, line.getTaxOverrideRate(), placeOfSupplyType, accId);
            }

            TaxCalculationLineResultDto lineResult = TaxCalculationLineResultDto.builder()
                    .lineIndex(line.getLineIndex() != null ? line.getLineIndex() : index++)
                    .productId(line.getProductId())
                    .productCode(line.getProductCode())
                    .productName(line.getProductName())
                    .itemCategory(line.getItemCategory())
                    .hsnSacCode(line.getHsnSacCode())
                    .appliedTaxCode(lineRes.getAppliedTaxCode())
                    .appliedTaxName(lineRes.getAppliedTaxName())
                    .appliedRuleCode(lineRes.getAppliedRuleCode())
                    .appliedRulePriority(lineRes.getAppliedRulePriority())
                    .appliedTotalRate(lineRes.getAppliedTotalRate())
                    .taxableAmount(lineRes.getTaxableAmount())
                    .totalTaxAmount(lineRes.getTotalTaxAmount())
                    .finalLineAmount(lineRes.getFinalTransactionAmount())
                    .cgstRate(lineRes.getCgstRate())
                    .cgstAmount(lineRes.getCgstAmount())
                    .sgstRate(lineRes.getSgstRate())
                    .sgstAmount(lineRes.getSgstAmount())
                    .utgstRate(lineRes.getUtgstRate())
                    .utgstAmount(lineRes.getUtgstAmount())
                    .igstRate(lineRes.getIgstRate())
                    .igstAmount(lineRes.getIgstAmount())
                    .cessRate(lineRes.getCessRate())
                    .cessAmount(lineRes.getCessAmount())
                    .isReverseCharge(lineRes.isReverseCharge())
                    .isExempt(lineRes.isExempt())
                    .calculationExplanation(lineRes.getCalculationExplanation())
                    .componentBreakdowns(lineRes.getComponentBreakdowns())
                    .build();

            lineResults.add(lineResult);
            if (lineRes.getAppliedTaxCode() != null) {
                distinctTaxCodes.add(lineRes.getAppliedTaxCode());
            }
            if (lineRes.isReverseCharge()) anyRcm = true;
            if (!lineRes.isExempt()) allExempt = false;

            totalTaxable = totalTaxable.add(lineRes.getTaxableAmount());
            totalTax = totalTax.add(lineRes.getTotalTaxAmount());
            totalFinal = totalFinal.add(lineRes.getFinalTransactionAmount());
            totalCgst = totalCgst.add(lineRes.getCgstAmount() != null ? lineRes.getCgstAmount() : BigDecimal.ZERO);
            totalSgst = totalSgst.add(lineRes.getSgstAmount() != null ? lineRes.getSgstAmount() : BigDecimal.ZERO);
            totalUtgst = totalUtgst.add(lineRes.getUtgstAmount() != null ? lineRes.getUtgstAmount() : BigDecimal.ZERO);
            totalIgst = totalIgst.add(lineRes.getIgstAmount() != null ? lineRes.getIgstAmount() : BigDecimal.ZERO);
            totalCess = totalCess.add(lineRes.getCessAmount() != null ? lineRes.getCessAmount() : BigDecimal.ZERO);

            // Group and aggregate components by code and nature
            for (TaxComponentBreakdownDto comp : lineRes.getComponentBreakdowns()) {
                String key = comp.getComponentCode() + "_" + comp.getAccountingNature() + "_" + comp.getCoaAccountCode();
                if (aggregatedComponents.containsKey(key)) {
                    TaxComponentBreakdownDto prev = aggregatedComponents.get(key);
                    prev.setComponentAmount(prev.getComponentAmount().add(comp.getComponentAmount()));
                } else {
                    aggregatedComponents.put(key, TaxComponentBreakdownDto.builder()
                            .componentCode(comp.getComponentCode())
                            .componentName(comp.getComponentName())
                            .componentRate(comp.getComponentRate())
                            .componentAmount(comp.getComponentAmount())
                            .accountingNature(comp.getAccountingNature())
                            .isRecoverable(comp.isRecoverable())
                            .coaAccountCode(comp.getCoaAccountCode())
                            .coaAccountName(comp.getCoaAccountName())
                            .build());
                }
            }
        }

        String primaryTaxCode = distinctTaxCodes.size() == 1
                ? distinctTaxCodes.iterator().next()
                : (distinctTaxCodes.isEmpty() ? "EXEMPT" : "MULTI_TAX");

        String explanation = String.format("Multi-line invoice with %d line items. Total Base Taxable: ₹%s, Total GST: ₹%s (CGST: ₹%s, SGST: ₹%s, IGST: ₹%s, UTGST: ₹%s), Grand Total: ₹%s.",
                lineResults.size(), totalTaxable, totalTax, totalCgst, totalSgst, totalIgst, totalUtgst, totalFinal);

        TaxCalculationResponseDto response = TaxCalculationResponseDto.builder()
                .success(true)
                .message("Multi-line invoice tax calculated successfully")
                .appliedTaxCode(primaryTaxCode)
                .appliedTaxName(distinctTaxCodes.size() == 1 ? primaryTaxCode : "Multi-Product Tax Split")
                .appliedRuleCode("LINE_DETERMINATION")
                .appliedRulePriority(1)
                .appliedTotalRate(totalTaxable.compareTo(BigDecimal.ZERO) > 0
                        ? totalTax.multiply(BigDecimal.valueOf(100)).divide(totalTaxable, 2, RoundingMode.HALF_UP)
                        : BigDecimal.ZERO)
                .taxableAmount(totalTaxable)
                .totalTaxAmount(totalTax)
                .finalTransactionAmount(totalFinal)
                .cgstRate(BigDecimal.ZERO)
                .cgstAmount(totalCgst)
                .sgstRate(BigDecimal.ZERO)
                .sgstAmount(totalSgst)
                .utgstRate(BigDecimal.ZERO)
                .utgstAmount(totalUtgst)
                .igstRate(BigDecimal.ZERO)
                .igstAmount(totalIgst)
                .cessRate(BigDecimal.ZERO)
                .cessAmount(totalCess)
                .otherTaxAmount(BigDecimal.ZERO)
                .isReverseCharge(anyRcm)
                .isExempt(allExempt)
                .placeOfSupplyType(placeOfSupplyType)
                .calculationExplanation(explanation)
                .componentBreakdowns(new ArrayList<>(aggregatedComponents.values()))
                .lineResults(lineResults)
                .build();

        if (req.getTransactionId() != null && req.getModule() != null) {
            persistSnapshot(accId, req, response);
        }

        return response;
    }

    /**
     * Calculates tax for a single line item or transaction line.
     */
    private TaxCalculationResponseDto calculateSingleLineTax(Long accId, TaxCalculationRequestDto req, String placeOfSupplyType) {
        LocalDate txDate = req.getTransactionDate() != null ? req.getTransactionDate() : LocalDate.now();

        // 1. Inspect Product Master for product attributes (if product referenced)
        Product prodObj = resolveProduct(req);
        boolean isProdTaxApplicable = prodObj == null || prodObj.getIsTaxApplicable();
        String prodTaxTreatment = prodObj != null ? prodObj.getTaxTreatment() : "TAXABLE";

        // Enrich request attributes from Product Master if not explicitly set
        if (prodObj != null) {
            if (req.getTaxCategory() == null || req.getTaxCategory().isBlank()) {
                req.setTaxCategory(prodObj.getTaxCategory());
            }
            if (req.getItemCategory() == null || req.getItemCategory().isBlank()) {
                req.setItemCategory(prodObj.getCategory() != null ? prodObj.getCategory() : prodObj.getSubCategory());
            }
            if (req.getHsnSacCode() == null || req.getHsnSacCode().isBlank()) {
                req.setHsnSacCode(prodObj.getHsnCode());
            }
            if (req.getIsTaxInclusive() == null && prodObj.getIsTaxInclusive() != null) {
                req.setIsTaxInclusive(prodObj.getIsTaxInclusive());
            }
        }

        // 2. Check Party or Category Exemption / RCM
        TaxExemption matchedExemption = resolveExemption(accId, req, txDate);
        boolean isExempt = !isProdTaxApplicable
                || "EXEMPT".equalsIgnoreCase(prodTaxTreatment)
                || "ZERO_RATED".equalsIgnoreCase(prodTaxTreatment)
                || "NON_TAXABLE".equalsIgnoreCase(prodTaxTreatment)
                || (matchedExemption != null && !Boolean.TRUE.equals(matchedExemption.getIsReverseCharge()));

        boolean isRcm = "REVERSE_CHARGE".equalsIgnoreCase(prodTaxTreatment)
                || (matchedExemption != null && Boolean.TRUE.equals(matchedExemption.getIsReverseCharge()));

        BigDecimal exemptionPct = (matchedExemption != null && matchedExemption.getExemptionPercentage() != null)
                ? matchedExemption.getExemptionPercentage()
                : (isExempt ? BigDecimal.valueOf(100) : BigDecimal.ZERO);

        // 3. Resolve Applicable Tax Code & Rule through 5-Tier Priority
        TaxRule matchedRule = null;
        TaxCode taxCodeObj = null;

        // Explicit requested tax code takes precedence if valid
        if (req.getRequestedTaxCode() != null && !req.getRequestedTaxCode().isBlank()) {
            taxCodeObj = taxCodeRepo.findByAccountIdAndTaxCodeIgnoreCase(accId, req.getRequestedTaxCode().trim()).orElse(null);
        }

        if (taxCodeObj == null && !isExempt) {
            matchedRule = resolveBestTaxRule(accId, req, placeOfSupplyType, txDate);
            if (matchedRule != null && matchedRule.getTaxCode() != null) {
                taxCodeObj = taxCodeRepo.findByAccountIdAndTaxCodeIgnoreCase(accId, matchedRule.getTaxCode()).orElse(null);
            }

            // If rule resolved to default or null, check if Product Master has its own configured tax code
            if ((matchedRule == null || "DEFAULT".equals(matchedRule.getRuleScope())) && prodObj != null && prodObj.getTaxCode() != null) {
                boolean dateValid = (prodObj.getTaxEffectiveFrom() == null || !txDate.isBefore(prodObj.getTaxEffectiveFrom()))
                        && (prodObj.getTaxEffectiveTo() == null || !txDate.isAfter(prodObj.getTaxEffectiveTo()));
                if (dateValid) {
                    TaxCode pCode = taxCodeRepo.findByAccountIdAndTaxCodeIgnoreCase(accId, prodObj.getTaxCode()).orElse(null);
                    if (pCode != null) {
                        taxCodeObj = pCode;
                    }
                }
            }
        }

        if (taxCodeObj == null) {
            String fallbackCode = isExempt ? "EXEMPT" : "GST-18";
            taxCodeObj = taxCodeRepo.findByAccountIdAndTaxCodeIgnoreCase(accId, fallbackCode)
                    .orElseGet(() -> {
                        configService.ensureDefaultTaxCatalogue(accId);
                        return taxCodeRepo.findByAccountIdAndTaxCodeIgnoreCase(accId, fallbackCode).orElse(null);
                    });
        }

        // 4. Resolve Point-in-Time Effective Tax Rate
        BigDecimal nominalRate = BigDecimal.ZERO;
        if (!isExempt && taxCodeObj != null) {
            // Check Product-level override if allowed
            if (prodObj != null && Boolean.TRUE.equals(prodObj.getTaxOverrideAllowed()) && prodObj.getTaxOverrideRate() != null) {
                nominalRate = prodObj.getTaxOverrideRate();
            } else {
                List<TaxRate> rates = taxRateRepo.findActiveRatesOnDate(accId, taxCodeObj.getTaxCode(), txDate);
                if (!rates.isEmpty()) {
                    nominalRate = rates.get(0).getRate();
                } else if (taxCodeObj.getDefaultRate() != null) {
                    nominalRate = taxCodeObj.getDefaultRate();
                }
            }
        }

        // Apply partial exemption if configured
        if (matchedExemption != null && exemptionPct.compareTo(BigDecimal.ZERO) > 0 && exemptionPct.compareTo(BigDecimal.valueOf(100)) < 0) {
            BigDecimal reductionMultiplier = BigDecimal.ONE.subtract(exemptionPct.divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP));
            nominalRate = nominalRate.multiply(reductionMultiplier).setScale(4, RoundingMode.HALF_UP);
        } else if (isExempt) {
            nominalRate = BigDecimal.ZERO;
        }

        // 5. Determine Base Taxable Amount
        BigDecimal qty = req.getQuantity() != null && req.getQuantity().compareTo(BigDecimal.ZERO) > 0 ? req.getQuantity() : BigDecimal.ONE;
        BigDecimal price = req.getUnitPrice() != null ? req.getUnitPrice() : BigDecimal.ZERO;
        BigDecimal rawAmt = req.getRawAmount() != null ? req.getRawAmount() : qty.multiply(price).setScale(2, RoundingMode.HALF_UP);
        BigDecimal disc = req.getDiscountAmount() != null ? req.getDiscountAmount() : BigDecimal.ZERO;
        BigDecimal freight = req.getFreightAmount() != null ? req.getFreightAmount() : BigDecimal.ZERO;
        BigDecimal addl = req.getAdditionalCharges() != null ? req.getAdditionalCharges() : BigDecimal.ZERO;

        boolean isInclusive = Boolean.TRUE.equals(req.getIsTaxInclusive()) || (taxCodeObj != null && Boolean.TRUE.equals(taxCodeObj.getIsTaxInclusive()));

        BigDecimal baseTaxable;
        BigDecimal totalTax;

        if (isInclusive && nominalRate.compareTo(BigDecimal.ZERO) > 0) {
            // Tax-Inclusive reverse calculation: Base = (Raw - Disc + Freight) / (1 + Rate / 100)
            BigDecimal grossTotal = rawAmt.subtract(disc).add(freight).add(addl).setScale(2, RoundingMode.HALF_UP);
            BigDecimal rateDivisor = BigDecimal.ONE.add(nominalRate.divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP));
            baseTaxable = grossTotal.divide(rateDivisor, 2, RoundingMode.HALF_UP);
            totalTax = grossTotal.subtract(baseTaxable);
        } else {
            // Tax-Exclusive forward calculation: Base = Raw - Disc + Freight
            if (req.getTaxableAmount() != null && req.getTaxableAmount().compareTo(BigDecimal.ZERO) > 0) {
                baseTaxable = req.getTaxableAmount().setScale(2, RoundingMode.HALF_UP);
            } else {
                baseTaxable = rawAmt.subtract(disc).add(freight).add(addl).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
            }
            totalTax = baseTaxable.multiply(nominalRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        }

        BigDecimal finalAmount = baseTaxable.add(totalTax).setScale(2, RoundingMode.HALF_UP);

        // 6. Component Splitting & Reconciling (CGST, SGST, UTGST, IGST)
        List<TaxComponentBreakdownDto> breakdowns = new ArrayList<>();
        BigDecimal cgstRate = BigDecimal.ZERO;
        BigDecimal cgstAmt = BigDecimal.ZERO;
        BigDecimal sgstRate = BigDecimal.ZERO;
        BigDecimal sgstAmt = BigDecimal.ZERO;
        BigDecimal utgstRate = BigDecimal.ZERO;
        BigDecimal utgstAmt = BigDecimal.ZERO;
        BigDecimal igstRate = BigDecimal.ZERO;
        BigDecimal igstAmt = BigDecimal.ZERO;
        BigDecimal cessRate = BigDecimal.ZERO;
        BigDecimal cessAmt = BigDecimal.ZERO;

        if (nominalRate.compareTo(BigDecimal.ZERO) > 0 && totalTax.compareTo(BigDecimal.ZERO) > 0) {
            String codeStr = taxCodeObj != null ? taxCodeObj.getTaxCode() : "GST-18";

            if ("INTER_STATE".equalsIgnoreCase(placeOfSupplyType) || "EXPORT".equalsIgnoreCase(placeOfSupplyType)) {
                // Inter-state IGST
                igstRate = nominalRate;
                igstAmt = totalTax;
                breakdowns.add(buildBreakdown(accId, codeStr, "IGST", "Integrated GST", igstRate, igstAmt, "OUTPUT", true));
            } else if ("UTGST".equalsIgnoreCase(placeOfSupplyType)) {
                // Union Territory: CGST 50% + UTGST 50%
                utgstRate = nominalRate.divide(BigDecimal.valueOf(2), 4, RoundingMode.HALF_UP);
                cgstRate = nominalRate.subtract(utgstRate);
                cgstAmt = totalTax.divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
                utgstAmt = totalTax.subtract(cgstAmt); // Odd-paisa safe reconciliation
                breakdowns.add(buildBreakdown(accId, codeStr, "CGST", "Central GST", cgstRate, cgstAmt, "OUTPUT", true));
                breakdowns.add(buildBreakdown(accId, codeStr, "UTGST", "Union Territory GST", utgstRate, utgstAmt, "OUTPUT", true));
            } else {
                // Intra-State: CGST 50% + SGST 50%
                sgstRate = nominalRate.divide(BigDecimal.valueOf(2), 4, RoundingMode.HALF_UP);
                cgstRate = nominalRate.subtract(sgstRate);
                cgstAmt = totalTax.divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
                sgstAmt = totalTax.subtract(cgstAmt); // Odd-paisa safe reconciliation
                breakdowns.add(buildBreakdown(accId, codeStr, "CGST", "Central GST", cgstRate, cgstAmt, "OUTPUT", true));
                breakdowns.add(buildBreakdown(accId, codeStr, "SGST", "State GST", sgstRate, sgstAmt, "OUTPUT", true));
            }
        }

        String ruleCode = matchedRule != null ? matchedRule.getRuleCode() : "DEFAULT";
        String explanation = String.format("Applied Tax Code [%s] @ %s%% (%s). Base Taxable: ₹%s, Tax: ₹%s, Line Total: ₹%s.",
                taxCodeObj != null ? taxCodeObj.getTaxCode() : "NONE",
                nominalRate, placeOfSupplyType, baseTaxable, totalTax, finalAmount);
        if (isExempt) {
            explanation += " [EXEMPTION APPLIED: " + (matchedExemption != null ? matchedExemption.getExemptionReason() : "Tax Exempt") + "]";
        }
        if (isRcm) {
            explanation += " [REVERSE CHARGE MECHANISM (RCM) ACTIVE - Tax payable by recipient]";
        }

        return TaxCalculationResponseDto.builder()
                .success(true)
                .message("Tax calculated successfully")
                .appliedTaxCode(taxCodeObj != null ? taxCodeObj.getTaxCode() : "EXEMPT")
                .appliedTaxName(taxCodeObj != null ? taxCodeObj.getTaxName() : "Exempt")
                .appliedRuleCode(ruleCode)
                .appliedRulePriority(matchedRule != null ? matchedRule.getPriority() : 10)
                .appliedTotalRate(nominalRate)
                .taxableAmount(baseTaxable)
                .totalTaxAmount(totalTax)
                .finalTransactionAmount(finalAmount)
                .cgstRate(cgstRate)
                .cgstAmount(cgstAmt)
                .sgstRate(sgstRate)
                .sgstAmount(sgstAmt)
                .utgstRate(utgstRate)
                .utgstAmount(utgstAmt)
                .igstRate(igstRate)
                .igstAmount(igstAmt)
                .cessRate(cessRate)
                .cessAmount(cessAmt)
                .otherTaxAmount(BigDecimal.ZERO)
                .isReverseCharge(isRcm)
                .isExempt(isExempt)
                .exemptionPercentage(exemptionPct)
                .exemptionReason(matchedExemption != null ? matchedExemption.getExemptionReason() : null)
                .placeOfSupplyType(placeOfSupplyType)
                .calculationExplanation(explanation)
                .componentBreakdowns(breakdowns)
                .build();
    }

    /**
     * Deterministic 5-Tier Tax Rule Resolution:
     * 1. Product-specific tax rule (product ID or product Code match)
     * 2. Product category / HSN tax rule
     * 3. Customer / Supplier specific tax rule
     * 4. Transaction module rule
     * 5. Default tax rule
     */
    public TaxRule resolveBestTaxRule(Long accId, TaxCalculationRequestDto req, String placeOfSupplyType, LocalDate onDate) {
        String mod = req.getModule() != null ? req.getModule().trim().toUpperCase() : "ALL";
        String txType = req.getTransactionType() != null ? req.getTransactionType().trim().toUpperCase() : "ALL";
        List<TaxRule> allActiveRules = taxRuleRepo.findCandidateRules(accId, mod, txType, onDate);
        if (allActiveRules == null || allActiveRules.isEmpty()) {
            allActiveRules = taxRuleRepo.findByAccountIdAndIsActiveTrueOrderByPriorityAsc(accId);
        }
        if (allActiveRules == null || allActiveRules.isEmpty()) {
            return null;
        }

        // TIER 1: Product-Specific Rule
        Long pId = req.getProductId();
        String pCode = req.getProductCode();
        if (pId != null || (pCode != null && !pCode.isBlank())) {
            for (TaxRule r : allActiveRules) {
                if (matchesJurisdiction(r, placeOfSupplyType)) {
                    if (pId != null && r.getProductId() != null && r.getProductId().equals(pId)) {
                        return r;
                    }
                    if (pCode != null && r.getProductCode() != null && r.getProductCode().equalsIgnoreCase(pCode.trim())) {
                        return r;
                    }
                }
            }
        }

        // TIER 2: Product Category / HSN Rule
        String cat = req.getItemCategory();
        String hsn = req.getHsnSacCode();
        String taxCat = req.getTaxCategory();
        if ((cat != null && !cat.isBlank()) || (hsn != null && !hsn.isBlank()) || (taxCat != null && !taxCat.isBlank())) {
            for (TaxRule r : allActiveRules) {
                if (matchesJurisdiction(r, placeOfSupplyType)) {
                    if (hsn != null && r.getHsnSacCode() != null && r.getHsnSacCode().equalsIgnoreCase(hsn.trim())) {
                        return r;
                    }
                    if (cat != null && r.getItemCategory() != null && r.getItemCategory().equalsIgnoreCase(cat.trim())) {
                        return r;
                    }
                    if (taxCat != null && r.getItemCategory() != null && r.getItemCategory().equalsIgnoreCase(taxCat.trim())) {
                        return r;
                    }
                }
            }
        }

        // TIER 3: Customer / Supplier Specific Rule
        Long partyId = req.getCustomerId() != null ? req.getCustomerId() : req.getSupplierId();
        for (TaxRule r : allActiveRules) {
            if (matchesJurisdiction(r, placeOfSupplyType)) {
                if (partyId != null && r.getPartyId() != null && r.getPartyId().equals(partyId)) {
                    return r;
                }
                if (r.getCustomerSupplierTaxCategory() != null && !r.getCustomerSupplierTaxCategory().isBlank()) {
                    if (r.getCustomerSupplierTaxCategory().equalsIgnoreCase(req.getTaxCategory())) {
                        return r;
                    }
                }
            }
        }

        // TIER 4: Transaction Module Specific Rule
        for (TaxRule r : allActiveRules) {
            if (matchesJurisdiction(r, placeOfSupplyType)) {
                if (r.getApplicableModule() != null && !"ALL".equalsIgnoreCase(r.getApplicableModule())) {
                    if (r.getApplicableModule().equalsIgnoreCase(mod) || isModuleEquivalent(r.getApplicableModule(), mod)) {
                        return r;
                    }
                }
            }
        }

        // TIER 5: Default Fallback Rule
        for (TaxRule r : allActiveRules) {
            if (matchesJurisdiction(r, placeOfSupplyType)) {
                return r;
            }
        }

        return allActiveRules.get(0);
    }

    /**
     * Explains the tax determination and applicable rules for a specific product.
     */
    public Map<String, Object> explainProductTax(Long productId, Long accountId) {
        Long accId = accountId != null ? accountId : configService.resolveAccountId();
        Product product = null;
        if (productRepo != null && productId != null) {
            product = productRepo.findById(productId.intValue()).orElse(null);
        }

        if (product == null) {
            return Map.of("success", false, "message", "Product not found with ID: " + productId);
        }

        LocalDate now = LocalDate.now();
        TaxCalculationRequestDto testReq = TaxCalculationRequestDto.builder()
                .accountId(accId)
                .productId(productId)
                .productCode(product.getProductCode())
                .itemCategory(product.getCategory())
                .hsnSacCode(product.getHsnCode())
                .taxCategory(product.getTaxCategory())
                .quantity(BigDecimal.ONE)
                .unitPrice(product.getPrice() != null ? new BigDecimal(product.getPrice()) : BigDecimal.valueOf(1000))
                .build();

        TaxRule matchedRule = resolveBestTaxRule(accId, testReq, "INTRA_STATE", now);
        TaxCalculationResponseDto intraCalc = calculateTax(testReq);

        testReq.setPlaceOfSupply("INTER_STATE");
        TaxCalculationResponseDto interCalc = calculateTax(testReq);

        Map<String, Object> explanation = new LinkedHashMap<>();
        explanation.put("success", true);
        explanation.put("productId", productId);
        explanation.put("productCode", product.getProductCode());
        explanation.put("productName", product.getProductName());
        explanation.put("itemCategory", product.getCategory());
        explanation.put("hsnCode", product.getHsnCode());
        explanation.put("configuredTaxCode", product.getTaxCode());
        explanation.put("configuredTaxTreatment", product.getTaxTreatment());
        explanation.put("isTaxApplicable", product.getIsTaxApplicable());
        explanation.put("isTaxInclusive", product.getIsTaxInclusive());
        explanation.put("appliedRuleScope", matchedRule != null ? matchedRule.getRuleScope() : "DEFAULT");
        explanation.put("appliedRuleCode", matchedRule != null ? matchedRule.getRuleCode() : "DEFAULT");
        explanation.put("appliedTaxCode", intraCalc.getAppliedTaxCode());
        explanation.put("effectiveRate", intraCalc.getAppliedTotalRate());
        explanation.put("intraStateBreakdown", Map.of(
                "cgstRate", intraCalc.getCgstRate(),
                "sgstRate", intraCalc.getSgstRate(),
                "totalTaxRate", intraCalc.getAppliedTotalRate()
        ));
        explanation.put("interStateBreakdown", Map.of(
                "igstRate", interCalc.getIgstRate(),
                "totalTaxRate", interCalc.getAppliedTotalRate()
        ));

        return explanation;
    }

    private Product resolveProduct(TaxCalculationRequestDto req) {
        if (productRepo == null) return null;
        try {
            if (req.getProductId() != null) {
                return productRepo.findById(req.getProductId().intValue()).orElse(null);
            }
            if (req.getProductCode() != null && !req.getProductCode().isBlank()) {
                return productRepo.findByProductCodeIgnoreCase(req.getProductCode().trim()).orElse(null);
            }
        } catch (Exception ignored) {}
        return null;
    }

    private boolean matchesJurisdiction(TaxRule r, String placeOfSupplyType) {
        if (r.getJurisdictionType() == null || r.getJurisdictionType().isBlank() || "ALL".equalsIgnoreCase(r.getJurisdictionType())) {
            return true;
        }
        return r.getJurisdictionType().equalsIgnoreCase(placeOfSupplyType);
    }

    private boolean isModuleEquivalent(String ruleMod, String reqMod) {
        if (ruleMod == null || reqMod == null) return false;
        String r = ruleMod.toUpperCase();
        String m = reqMod.toUpperCase();
        if (r.equals(m)) return true;
        if ((r.equals("AR") || r.equals("ACCOUNTS_RECEIVABLE")) && (m.equals("AR") || m.equals("ACCOUNTS_RECEIVABLE") || m.equals("SALES"))) return true;
        if ((r.equals("AP") || r.equals("ACCOUNTS_PAYABLE")) && (m.equals("AP") || m.equals("ACCOUNTS_PAYABLE") || m.equals("PROCUREMENT"))) return true;
        return false;
    }

    private TaxCalculationResponseDto applyRateOverride(TaxCalculationResponseDto baseRes, BigDecimal overrideRate,
                                                        String placeOfSupplyType, Long accId) {
        BigDecimal baseTaxable = baseRes.getTaxableAmount();
        BigDecimal newTax = baseTaxable.multiply(overrideRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal newTotal = baseTaxable.add(newTax).setScale(2, RoundingMode.HALF_UP);

        BigDecimal cgstRate = BigDecimal.ZERO, cgstAmt = BigDecimal.ZERO;
        BigDecimal sgstRate = BigDecimal.ZERO, sgstAmt = BigDecimal.ZERO;
        BigDecimal igstRate = BigDecimal.ZERO, igstAmt = BigDecimal.ZERO;
        List<TaxComponentBreakdownDto> breakdowns = new ArrayList<>();

        if ("INTER_STATE".equalsIgnoreCase(placeOfSupplyType) || "EXPORT".equalsIgnoreCase(placeOfSupplyType)) {
            igstRate = overrideRate;
            igstAmt = newTax;
            breakdowns.add(buildBreakdown(accId, baseRes.getAppliedTaxCode(), "IGST", "Integrated GST", igstRate, igstAmt, "OUTPUT", true));
        } else {
            sgstRate = overrideRate.divide(BigDecimal.valueOf(2), 4, RoundingMode.HALF_UP);
            cgstRate = overrideRate.subtract(sgstRate);
            cgstAmt = newTax.divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
            sgstAmt = newTax.subtract(cgstAmt);
            breakdowns.add(buildBreakdown(accId, baseRes.getAppliedTaxCode(), "CGST", "Central GST", cgstRate, cgstAmt, "OUTPUT", true));
            breakdowns.add(buildBreakdown(accId, baseRes.getAppliedTaxCode(), "SGST", "State GST", sgstRate, sgstAmt, "OUTPUT", true));
        }

        return TaxCalculationResponseDto.builder()
                .success(true)
                .message("Tax calculated with manual product override")
                .appliedTaxCode(baseRes.getAppliedTaxCode())
                .appliedTaxName(baseRes.getAppliedTaxName() + " (Override)")
                .appliedRuleCode("PRODUCT_OVERRIDE")
                .appliedRulePriority(0)
                .appliedTotalRate(overrideRate)
                .taxableAmount(baseTaxable)
                .totalTaxAmount(newTax)
                .finalTransactionAmount(newTotal)
                .cgstRate(cgstRate)
                .cgstAmount(cgstAmt)
                .sgstRate(sgstRate)
                .sgstAmount(sgstAmt)
                .utgstRate(BigDecimal.ZERO)
                .utgstAmount(BigDecimal.ZERO)
                .igstRate(igstRate)
                .igstAmount(igstAmt)
                .cessRate(BigDecimal.ZERO)
                .cessAmount(BigDecimal.ZERO)
                .otherTaxAmount(BigDecimal.ZERO)
                .isReverseCharge(baseRes.isReverseCharge())
                .isExempt(false)
                .placeOfSupplyType(placeOfSupplyType)
                .calculationExplanation(String.format("Product Tax Override: Applied rate %s%%. Base: ₹%s, Tax: ₹%s, Final: ₹%s.",
                        overrideRate, baseTaxable, newTax, newTotal))
                .componentBreakdowns(breakdowns)
                .build();
    }

    private String resolvePlaceOfSupplyType(Long accId, TaxCalculationRequestDto req) {
        if (req.getPlaceOfSupply() != null && !req.getPlaceOfSupply().isBlank()) {
            String p = req.getPlaceOfSupply().trim().toUpperCase();
            if (p.contains("INTER") || "INTER_STATE".equals(p)) return "INTER_STATE";
            if (p.contains("INTRA") || "INTRA_STATE".equals(p)) return "INTRA_STATE";
            if (p.contains("EXPORT")) return "EXPORT";
            if (p.contains("SEZ")) return "SEZ";
            if (UNION_TERRITORIES.contains(p)) return "UTGST";
        }

        // Customer state resolution
        String custState = req.getDestState();
        if (custState == null && req.getCustomerId() != null && customerRepo != null) {
            try {
                Customer c = customerRepo.findById(req.getCustomerId()).orElse(null);
                if (c != null) {
                    if ("INTER_STATE".equalsIgnoreCase(c.getPlaceOfSupply())) return "INTER_STATE";
                    custState = c.getBillingState() != null ? c.getBillingState() : c.getShippingState();
                }
            } catch (Exception ignored) {}
        }

        String origState = req.getOriginState() != null ? req.getOriginState().trim().toUpperCase() : "MAHARASHTRA";
        if (custState != null) {
            String normCust = custState.trim().toUpperCase();
            if (UNION_TERRITORIES.contains(normCust)) {
                return "UTGST";
            }
            if (!normCust.equalsIgnoreCase(origState)) {
                return "INTER_STATE";
            }
        }
        return "INTRA_STATE";
    }

    private TaxExemption resolveExemption(Long accId, TaxCalculationRequestDto req, LocalDate onDate) {
        Long partyId = req.getCustomerId() != null ? req.getCustomerId() : req.getSupplierId();
        if (partyId != null) {
            List<TaxExemption> exemptions = taxExemptionRepo.findActiveExemptionsForParty(accId, partyId, onDate);
            if (!exemptions.isEmpty()) {
                return exemptions.get(0);
            }
        }
        if ("EXEMPT".equalsIgnoreCase(req.getTaxCategory()) || "ZERO_RATED".equalsIgnoreCase(req.getTaxCategory())) {
            return TaxExemption.builder()
                    .exemptionType("CATEGORY")
                    .exemptionReason("Zero-Rated / Exempt Tax Category")
                    .exemptionPercentage(BigDecimal.valueOf(100))
                    .isReverseCharge(false)
                    .build();
        }
        if ("REVERSE_CHARGE".equalsIgnoreCase(req.getTaxCategory())) {
            return TaxExemption.builder()
                    .exemptionType("RCM")
                    .exemptionReason("Reverse Charge Mechanism")
                    .exemptionPercentage(BigDecimal.ZERO)
                    .isReverseCharge(true)
                    .build();
        }
        return null;
    }

    private TaxComponentBreakdownDto buildBreakdown(Long accId, String taxCode, String compCode, String compName,
                                                    BigDecimal rate, BigDecimal amt, String nature, boolean recoverable) {
        String coaCode = null;
        String coaName = null;
        Optional<TaxAccountingMapping> mapOpt = taxAccountingMappingRepo.findByAccountIdAndTaxCodeAndComponentCodeAndTaxNature(
                accId, taxCode, compCode, nature);
        if (mapOpt.isPresent()) {
            coaCode = mapOpt.get().getCoaAccountCode();
            coaName = mapOpt.get().getCoaAccountName();
        }
        return TaxComponentBreakdownDto.builder()
                .componentCode(compCode)
                .componentName(compName)
                .componentRate(rate)
                .componentAmount(amt)
                .accountingNature(nature)
                .isRecoverable(recoverable)
                .coaAccountCode(coaCode)
                .coaAccountName(coaName)
                .build();
    }

    private void persistSnapshot(Long accId, TaxCalculationRequestDto req, TaxCalculationResponseDto res) {
        try {
            TaxCalculationSnapshot snap = TaxCalculationSnapshot.builder()
                    .accountId(accId)
                    .module(req.getModule())
                    .transactionType(req.getTransactionType())
                    .transactionId(req.getTransactionId())
                    .transactionNumber(req.getTransactionNumber())
                    .taxCode(res.getAppliedTaxCode())
                    .taxRuleCode(res.getAppliedRuleCode())
                    .taxableAmount(res.getTaxableAmount())
                    .appliedTaxRate(res.getAppliedTotalRate())
                    .cgstRate(res.getCgstRate())
                    .cgstAmount(res.getCgstAmount())
                    .sgstRate(res.getSgstRate())
                    .sgstAmount(res.getSgstAmount())
                    .utgstRate(res.getUtgstRate())
                    .utgstAmount(res.getUtgstAmount())
                    .igstRate(res.getIgstRate())
                    .igstAmount(res.getIgstAmount())
                    .cessRate(res.getCessRate())
                    .cessAmount(res.getCessAmount())
                    .totalTaxAmount(res.getTotalTaxAmount())
                    .finalTransactionAmount(res.getFinalTransactionAmount())
                    .isReverseCharge(res.isReverseCharge())
                    .isExempt(res.isExempt())
                    .placeOfSupply(res.getPlaceOfSupplyType())
                    .calculationNotes(res.getCalculationExplanation())
                    .build();
            snapshotRepo.save(snap);
        } catch (Exception ex) {
            log.error("[TaxEngine] Failed persisting calculation snapshot: {}", ex.getMessage());
        }
    }
}
