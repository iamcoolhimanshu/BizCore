package com.codewithhimanshu.tax.service;

import com.codewithhimanshu.tax.dto.TaxDashboardSummaryDto;
import com.codewithhimanshu.tax.entity.*;
import com.codewithhimanshu.tax.repository.*;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class TaxConfigurationService {

    @Autowired private TaxTypeRepository taxTypeRepo;
    @Autowired private TaxCodeRepository taxCodeRepo;
    @Autowired private TaxRateRepository taxRateRepo;
    @Autowired private TaxComponentRepository taxComponentRepo;
    @Autowired private TaxJurisdictionRepository taxJurisdictionRepo;
    @Autowired private TaxRuleRepository taxRuleRepo;
    @Autowired private TaxExemptionRepository taxExemptionRepo;
    @Autowired private TaxAccountingMappingRepository taxAccountingMappingRepo;
    @Autowired private TaxCalculationSnapshotRepository snapshotRepo;
    @Autowired private AppUserService userService;
    @Autowired private com.codewithhimanshu.demo.Repository.ProductRepository productRepo;

    public Long resolveAccountId() {
        try {
            AppUser u = userService.getLoggedInUser();
            return (u != null && u.getAccount() != null) ? u.getAccount().getAccount_id() : 1L;
        } catch (Exception e) {
            return 1L;
        }
    }

    public Long resolveUserId() {
        try {
            return userService.getLoggedInUserId();
        } catch (Exception e) {
            return 1L;
        }
    }

    // ──────────────────────────────────────────────────────────────────────────
    // DASHBOARD SUMMARY
    // ──────────────────────────────────────────────────────────────────────────
    public List<TaxCalculationSnapshot> getRecentSnapshots() {
        return snapshotRepo.findTop50ByAccountIdOrderByCalculatedAtDesc(resolveAccountId());
    }

    public TaxDashboardSummaryDto getDashboardSummary() {
        Long acc = resolveAccountId();
        List<TaxCode> codes = taxCodeRepo.findByAccountIdOrderByIdAsc(acc);
        List<TaxRule> rules = taxRuleRepo.findByAccountIdOrderByPriorityAsc(acc);

        List<Map<String, Object>> recentCodes = new ArrayList<>();
        int count = 0;
        for (TaxCode c : codes) {
            if (count++ >= 5) break;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("taxCode", c.getTaxCode());
            m.put("taxName", c.getTaxName());
            m.put("taxType", c.getTaxTypeCode());
            m.put("rate", c.getDefaultRate());
            m.put("isActive", c.getIsActive());
            recentCodes.add(m);
        }

        List<TaxCalculationSnapshot> snapshots = snapshotRepo.findTop50ByAccountIdOrderByCalculatedAtDesc(acc);
        List<Map<String, Object>> recentSnaps = new ArrayList<>();
        count = 0;
        for (TaxCalculationSnapshot s : snapshots) {
            if (count++ >= 5) break;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("transactionNumber", s.getTransactionNumber());
            m.put("module", s.getModule());
            m.put("taxCode", s.getTaxCode());
            m.put("taxableAmount", s.getTaxableAmount());
            m.put("totalTaxAmount", s.getTotalTaxAmount());
            m.put("calculatedAt", s.getCalculatedAt());
            recentSnaps.add(m);
        }

        return TaxDashboardSummaryDto.builder()
                .totalTaxCodes(codes.size())
                .activeTaxCodes(codes.stream().filter(c -> Boolean.TRUE.equals(c.getIsActive())).count())
                .totalTaxTypes(taxTypeRepo.findByAccountIdOrderByIdAsc(acc).size())
                .totalTaxRules(rules.size())
                .activeTaxRules(rules.stream().filter(r -> Boolean.TRUE.equals(r.getIsActive())).count())
                .totalTaxComponents(taxComponentRepo.findByAccountIdOrderByParentTaxCodeAscCalcSequenceAsc(acc).size())
                .totalJurisdictions(taxJurisdictionRepo.findByAccountIdOrderByIdAsc(acc).size())
                .totalExemptions(taxExemptionRepo.findByAccountIdOrderByValidFromDesc(acc).size())
                .totalAccountingMappings(taxAccountingMappingRepo.findByAccountIdOrderByIdAsc(acc).size())
                .recentTaxCodes(recentCodes)
                .recentCalculationSnapshots(recentSnaps)
                .build();
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX TYPES
    // ──────────────────────────────────────────────────────────────────────────
    public List<TaxType> getAllTaxTypes() {
        return taxTypeRepo.findByAccountIdOrderByIdAsc(resolveAccountId());
    }

    @Transactional
    public TaxType saveTaxType(TaxType entity) {
        Long acc = resolveAccountId();
        entity.setAccountId(acc);
        entity.setUpdatedBy(resolveUserId());
        if (entity.getId() == null) {
            entity.setCreatedBy(resolveUserId());
        }
        return taxTypeRepo.save(entity);
    }

    @Transactional
    public void deleteTaxType(Long id) {
        taxTypeRepo.deleteById(id);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX CODES
    // ──────────────────────────────────────────────────────────────────────────
    public List<TaxCode> getAllTaxCodes() {
        return taxCodeRepo.findByAccountIdOrderByIdAsc(resolveAccountId());
    }

    public Optional<TaxCode> getTaxCode(String code) {
        return taxCodeRepo.findByAccountIdAndTaxCodeIgnoreCase(resolveAccountId(), code);
    }

    @Transactional
    public TaxCode saveTaxCode(TaxCode entity) {
        Long acc = resolveAccountId();
        entity.setAccountId(acc);
        entity.setUpdatedBy(resolveUserId());
        if (entity.getId() == null) {
            entity.setCreatedBy(resolveUserId());
        }
        TaxCode saved = taxCodeRepo.save(entity);

        // Auto-maintain rate history entry for the tax code
        if (saved.getDefaultRate() != null) {
            ensureRateHistory(acc, saved.getTaxCode(), saved.getDefaultRate(), saved.getEffectiveFrom(), saved.getEffectiveTo());
        }
        return saved;
    }

    @Transactional
    public void deleteTaxCode(Long id) {
        taxCodeRepo.deleteById(id);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX RATES
    // ──────────────────────────────────────────────────────────────────────────
    public List<TaxRate> getAllTaxRates() {
        return taxRateRepo.findByAccountIdOrderByTaxCodeAscEffectiveFromDesc(resolveAccountId());
    }

    public List<TaxRate> getRatesForCode(String taxCode) {
        return taxRateRepo.findByAccountIdAndTaxCodeOrderByEffectiveFromDesc(resolveAccountId(), taxCode);
    }

    @Transactional
    public TaxRate saveTaxRate(TaxRate entity) {
        Long acc = resolveAccountId();
        entity.setAccountId(acc);
        entity.setUpdatedBy(resolveUserId());
        if (entity.getId() == null) {
            entity.setCreatedBy(resolveUserId());
            entity.setVersion(1);
        } else {
            entity.setVersion((entity.getVersion() != null ? entity.getVersion() : 1) + 1);
        }
        return taxRateRepo.save(entity);
    }

    @Transactional
    public void deleteTaxRate(Long id) {
        taxRateRepo.deleteById(id);
    }

    private void ensureRateHistory(Long acc, String taxCode, BigDecimal rate, LocalDate effFrom, LocalDate effTo) {
        LocalDate from = effFrom != null ? effFrom : LocalDate.of(2020, 1, 1);
        List<TaxRate> existing = taxRateRepo.findByAccountIdAndTaxCodeOrderByEffectiveFromDesc(acc, taxCode);
        if (existing.isEmpty()) {
            TaxRate tr = TaxRate.builder()
                    .accountId(acc)
                    .taxCode(taxCode)
                    .rate(rate)
                    .effectiveFrom(from)
                    .effectiveTo(effTo)
                    .rateStatus("ACTIVE")
                    .version(1)
                    .build();
            taxRateRepo.save(tr);
        }
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX COMPONENTS
    // ──────────────────────────────────────────────────────────────────────────
    public List<TaxComponent> getAllTaxComponents() {
        return taxComponentRepo.findByAccountIdOrderByParentTaxCodeAscCalcSequenceAsc(resolveAccountId());
    }

    public List<TaxComponent> getComponentsForTaxCode(String parentTaxCode) {
        return taxComponentRepo.findByAccountIdAndParentTaxCodeAndIsActiveTrueOrderByCalcSequenceAsc(resolveAccountId(), parentTaxCode);
    }

    @Transactional
    public TaxComponent saveTaxComponent(TaxComponent entity) {
        Long acc = resolveAccountId();
        entity.setAccountId(acc);
        entity.setUpdatedBy(resolveUserId());
        if (entity.getId() == null) {
            entity.setCreatedBy(resolveUserId());
        }
        return taxComponentRepo.save(entity);
    }

    @Transactional
    public void deleteTaxComponent(Long id) {
        taxComponentRepo.deleteById(id);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX JURISDICTIONS
    // ──────────────────────────────────────────────────────────────────────────
    public List<TaxJurisdiction> getAllTaxJurisdictions() {
        return taxJurisdictionRepo.findByAccountIdOrderByIdAsc(resolveAccountId());
    }

    @Transactional
    public TaxJurisdiction saveTaxJurisdiction(TaxJurisdiction entity) {
        Long acc = resolveAccountId();
        entity.setAccountId(acc);
        entity.setUpdatedBy(resolveUserId());
        if (entity.getId() == null) {
            entity.setCreatedBy(resolveUserId());
        }
        return taxJurisdictionRepo.save(entity);
    }

    @Transactional
    public void deleteTaxJurisdiction(Long id) {
        taxJurisdictionRepo.deleteById(id);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX RULES & CONDITIONS
    // ──────────────────────────────────────────────────────────────────────────
    public List<TaxRule> getAllTaxRules() {
        return taxRuleRepo.findByAccountIdOrderByPriorityAsc(resolveAccountId());
    }

    @Transactional
    public TaxRule saveTaxRule(TaxRule entity) {
        Long acc = resolveAccountId();
        entity.setAccountId(acc);
        entity.setUpdatedBy(resolveUserId());
        if (entity.getId() == null) {
            entity.setCreatedBy(resolveUserId());
        }
        if (entity.getProductId() != null && productRepo != null) {
            productRepo.findById(entity.getProductId().intValue()).ifPresent(prod -> {
                if (entity.getProductCode() == null || entity.getProductCode().trim().isEmpty()) {
                    entity.setProductCode(prod.getProductCode() != null ? prod.getProductCode() : prod.getSkuCode());
                }
                if (entity.getProductName() == null || entity.getProductName().trim().isEmpty()) {
                    entity.setProductName(prod.getProductName() != null ? prod.getProductName() : ("Item #" + prod.getId()));
                }
            });
        }
        if (entity.getConditions() != null) {
            for (TaxRuleCondition c : entity.getConditions()) {
                c.setRule(entity);
            }
        }
        return taxRuleRepo.save(entity);
    }

    public Map<String, Object> searchProductOptions(String query, boolean includeInactive, int page, int size) {
        Long accId = resolveAccountId();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(size, 50));
        Page<com.codewithhimanshu.demo.Entity.Product> result = productRepo.searchProducts(
                accId,
                (query != null && !query.trim().isEmpty() ? query.trim() : null),
                includeInactive,
                pageable);

        List<Map<String, Object>> items = result.getContent().stream().map(p -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", p.getId());
            m.put("productId", p.getId());
            String pCode = p.getProductCode() != null ? p.getProductCode() : (p.getSkuCode() != null ? p.getSkuCode() : (p.getSku() != null ? p.getSku() : "PROD-" + p.getId()));
            m.put("productCode", pCode);
            m.put("sku", p.getSku() != null ? p.getSku() : pCode);
            m.put("productName", p.getProductName() != null ? p.getProductName() : ("Item #" + p.getId()));
            m.put("category", p.getCategory());
            m.put("description", p.getDescription());
            m.put("productImage", p.getProductImage());
            m.put("isActive", p.getIsActive() != null ? p.getIsActive() : true);
            return m;
        }).collect(Collectors.toList());

        Map<String, Object> res = new HashMap<>();
        res.put("content", items);
        res.put("totalElements", result.getTotalElements());
        res.put("totalPages", result.getTotalPages());
        res.put("page", result.getNumber());
        return res;
    }

    @Transactional
    public void deleteTaxRule(Long id) {
        taxRuleRepo.deleteById(id);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX EXEMPTIONS
    // ──────────────────────────────────────────────────────────────────────────
    public List<TaxExemption> getAllTaxExemptions() {
        return taxExemptionRepo.findByAccountIdOrderByValidFromDesc(resolveAccountId());
    }

    @Transactional
    public TaxExemption saveTaxExemption(TaxExemption entity) {
        Long acc = resolveAccountId();
        entity.setAccountId(acc);
        entity.setUpdatedBy(resolveUserId());
        if (entity.getId() == null) {
            entity.setCreatedBy(resolveUserId());
        }
        return taxExemptionRepo.save(entity);
    }

    @Transactional
    public void deleteTaxExemption(Long id) {
        taxExemptionRepo.deleteById(id);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX ACCOUNTING MAPPINGS
    // ──────────────────────────────────────────────────────────────────────────
    public List<TaxAccountingMapping> getAllAccountingMappings() {
        return taxAccountingMappingRepo.findByAccountIdOrderByIdAsc(resolveAccountId());
    }

    @Transactional
    public TaxAccountingMapping saveAccountingMapping(TaxAccountingMapping entity) {
        Long acc = resolveAccountId();
        entity.setAccountId(acc);
        entity.setUpdatedBy(resolveUserId());
        if (entity.getId() == null) {
            entity.setCreatedBy(resolveUserId());
        }
        return taxAccountingMappingRepo.save(entity);
    }

    @Transactional
    public void deleteAccountingMapping(Long id) {
        taxAccountingMappingRepo.deleteById(id);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // SEED ENTERPRISE TAX MASTERS (Idempotent for Tenant)
    // ──────────────────────────────────────────────────────────────────────────
    @Transactional
    public void ensureDefaultTaxCatalogue(Long accId) {
        if (accId == null) accId = 1L;

        // 1. Tax Types
        ensureTaxType(accId, "GST", "Goods and Services Tax", "BOTH", "PERCENTAGE", true, false);
        ensureTaxType(accId, "IGST", "Integrated Goods and Services Tax", "BOTH", "PERCENTAGE", true, false);
        ensureTaxType(accId, "CGST", "Central Goods and Services Tax", "BOTH", "PERCENTAGE", true, false);
        ensureTaxType(accId, "SGST", "State Goods and Services Tax", "BOTH", "PERCENTAGE", true, false);
        ensureTaxType(accId, "UTGST", "Union Territory GST", "BOTH", "PERCENTAGE", true, false);
        ensureTaxType(accId, "CESS", "GST Compensation Cess", "BOTH", "PERCENTAGE", true, false);
        ensureTaxType(accId, "VAT", "Value Added Tax", "BOTH", "PERCENTAGE", true, false);
        ensureTaxType(accId, "CUSTOMS", "Customs & Import Duties", "INPUT", "PERCENTAGE", false, false);
        ensureTaxType(accId, "TDS", "Tax Deducted at Source", "WITHHOLDING", "PERCENTAGE", true, false);
        ensureTaxType(accId, "TCS", "Tax Collected at Source", "WITHHOLDING", "PERCENTAGE", true, false);

        // 2. Tax Codes
        ensureTaxCode(accId, "GST-18", "GST 18% (Standard Rate)", "GST", new BigDecimal("18.00"), "PERCENTAGE", false);
        ensureTaxCode(accId, "GST-12", "GST 12% (Reduced Rate)", "GST", new BigDecimal("12.00"), "PERCENTAGE", false);
        ensureTaxCode(accId, "GST-05", "GST 5% (Essential Goods)", "GST", new BigDecimal("5.00"), "PERCENTAGE", false);
        ensureTaxCode(accId, "GST-28", "GST 28% (Luxury & Sin Goods)", "GST", new BigDecimal("28.00"), "PERCENTAGE", false);
        ensureTaxCode(accId, "GST-00", "Zero Rated / Nil GST 0%", "GST", BigDecimal.ZERO, "PERCENTAGE", false);
        ensureTaxCode(accId, "EXEMPT", "Exempt from GST", "GST", BigDecimal.ZERO, "PERCENTAGE", false);
        ensureTaxCode(accId, "CUSTOM-08", "Custom Import Duty 8%", "CUSTOMS", new BigDecimal("8.00"), "PERCENTAGE", false);
        ensureTaxCode(accId, "CUSTOM-20", "Custom Surcharge 20%", "CUSTOMS", new BigDecimal("20.00"), "PERCENTAGE", false);

        // 3. Components for GST-18
        ensureComponent(accId, "GST-18", "CGST", "Central GST 9%", new BigDecimal("9.00"), 1, "INTRA_STATE", "BOTH");
        ensureComponent(accId, "GST-18", "SGST", "State GST 9%", new BigDecimal("9.00"), 2, "INTRA_STATE", "BOTH");
        ensureComponent(accId, "GST-18", "UTGST", "Union Territory GST 9%", new BigDecimal("9.00"), 3, "UTGST", "BOTH");
        ensureComponent(accId, "GST-18", "IGST", "Integrated GST 18%", new BigDecimal("18.00"), 4, "INTER_STATE", "BOTH");

        // Components for GST-12
        ensureComponent(accId, "GST-12", "CGST", "Central GST 6%", new BigDecimal("6.00"), 1, "INTRA_STATE", "BOTH");
        ensureComponent(accId, "GST-12", "SGST", "State GST 6%", new BigDecimal("6.00"), 2, "INTRA_STATE", "BOTH");
        ensureComponent(accId, "GST-12", "IGST", "Integrated GST 12%", new BigDecimal("12.00"), 3, "INTER_STATE", "BOTH");

        // Components for GST-05
        ensureComponent(accId, "GST-05", "CGST", "Central GST 2.5%", new BigDecimal("2.50"), 1, "INTRA_STATE", "BOTH");
        ensureComponent(accId, "GST-05", "SGST", "State GST 2.5%", new BigDecimal("2.50"), 2, "INTRA_STATE", "BOTH");
        ensureComponent(accId, "GST-05", "IGST", "Integrated GST 5%", new BigDecimal("5.00"), 3, "INTER_STATE", "BOTH");

        // Components for GST-28
        ensureComponent(accId, "GST-28", "CGST", "Central GST 14%", new BigDecimal("14.00"), 1, "INTRA_STATE", "BOTH");
        ensureComponent(accId, "GST-28", "SGST", "State GST 14%", new BigDecimal("14.00"), 2, "INTRA_STATE", "BOTH");
        ensureComponent(accId, "GST-28", "IGST", "Integrated GST 28%", new BigDecimal("28.00"), 3, "INTER_STATE", "BOTH");

        // 4. Jurisdictions (Standard India GST Jurisdictions)
        ensureJurisdiction(accId, "JUR-DOMESTIC", "Domestic India Standard", "IN", null, false, "DOMESTIC", "CGST_SGST");
        ensureJurisdiction(accId, "JUR-INTERSTATE", "Inter-State Integrated GST", "IN", null, false, "INTER_STATE", "IGST");
        ensureJurisdiction(accId, "JUR-SEZ", "Special Economic Zone (SEZ)", "IN", null, false, "SEZ", "ZERO_RATED");
        ensureJurisdiction(accId, "JUR-EXPORT", "Zero-Rated Export Out-of-Country", "EX", null, false, "EXPORT", "ZERO_RATED");
        ensureJurisdiction(accId, "JUR-UT-ANDAMAN", "Andaman & Nicobar Islands (UT)", "IN", "AN", true, "INTRA_STATE", "CGST_UTGST");
        ensureJurisdiction(accId, "JUR-UT-CHANDIGARH", "Chandigarh (UT)", "IN", "CH", true, "INTRA_STATE", "CGST_UTGST");
        ensureJurisdiction(accId, "JUR-UT-LADAKH", "Ladakh (UT)", "IN", "LA", true, "INTRA_STATE", "CGST_UTGST");

        // 5. Rules
        ensureTaxRule(accId, "RULE-GST-18-STD", "Standard GST 18% Rule", "GST-18", "ALL", "ALL", 10);
        ensureTaxRule(accId, "RULE-GST-12-RED", "Reduced GST 12% Rule", "GST-12", "ALL", "ALL", 20);
        ensureTaxRule(accId, "RULE-GST-05-ESS", "Essential Goods GST 5% Rule", "GST-05", "ALL", "ALL", 30);
        ensureTaxRule(accId, "RULE-EXEMPT", "Tax Exemption Rule", "EXEMPT", "ALL", "ALL", 5);

        // 6. Connect Tax Accounting Mappings with Chart of Accounts
        ensureAccountingMapping(accId, "GST-18", "CGST", "OUTPUT", "SALES", "CREDIT", "2210");
        ensureAccountingMapping(accId, "GST-18", "SGST", "OUTPUT", "SALES", "CREDIT", "2220");
        ensureAccountingMapping(accId, "GST-18", "IGST", "OUTPUT", "SALES", "CREDIT", "2230");
        ensureAccountingMapping(accId, "GST-18", "CGST", "INPUT", "PROCUREMENT", "DEBIT", "1310");
        ensureAccountingMapping(accId, "GST-18", "SGST", "INPUT", "PROCUREMENT", "DEBIT", "1320");
        ensureAccountingMapping(accId, "GST-18", "IGST", "INPUT", "PROCUREMENT", "DEBIT", "1330");
    }

    private void ensureTaxType(Long accId, String code, String name, String nature, String basis, boolean recoverable, boolean compound) {
        Optional<TaxType> existing = taxTypeRepo.findByAccountIdAndTypeCodeIgnoreCase(accId, code);
        if (existing.isEmpty()) {
            taxTypeRepo.save(TaxType.builder()
                    .accountId(accId)
                    .typeCode(code)
                    .typeName(name)
                    .taxNature(nature)
                    .calculationBasis(basis)
                    .isRecoverable(recoverable)
                    .isCompoundTax(compound)
                    .isActive(true)
                    .build());
        } else {
            TaxType t = existing.get();
            boolean dirty = false;
            if (t.getTypeCode() == null || t.getTypeCode().trim().isEmpty()) {
                t.setTypeCode(code);
                dirty = true;
            }
            if (t.getTypeName() == null || t.getTypeName().trim().isEmpty()) {
                t.setTypeName(name);
                dirty = true;
            }
            if (dirty) taxTypeRepo.save(t);
        }
    }

    private void ensureTaxCode(Long accId, String code, String name, String typeCode, BigDecimal rate, String method, boolean inclusive) {
        if (!taxCodeRepo.existsByAccountIdAndTaxCodeIgnoreCase(accId, code)) {
            taxCodeRepo.save(TaxCode.builder()
                    .accountId(accId)
                    .taxCode(code)
                    .taxName(name)
                    .taxTypeCode(typeCode)
                    .defaultRate(rate)
                    .calculationMethod(method)
                    .isTaxInclusive(inclusive)
                    .isRecoverable(true)
                    .effectiveFrom(LocalDate.of(2020, 1, 1))
                    .isActive(true)
                    .applicableTransactions("ALL")
                    .build());
            ensureRateHistory(accId, code, rate, LocalDate.of(2020, 1, 1), null);
        }
    }

    private void ensureComponent(Long accId, String parentTaxCode, String compCode, String compName,
                                 BigDecimal rate, int seq, String jurType, String nature) {
        List<TaxComponent> existing = taxComponentRepo.findByAccountIdAndParentTaxCodeOrderByCalcSequenceAsc(accId, parentTaxCode);
        boolean exists = existing.stream().anyMatch(c -> c.getComponentCode().equalsIgnoreCase(compCode));
        if (!exists) {
            taxComponentRepo.save(TaxComponent.builder()
                    .accountId(accId)
                    .parentTaxCode(parentTaxCode)
                    .componentCode(compCode)
                    .componentName(compName)
                    .ratePercentage(rate)
                    .calcSequence(seq)
                    .applicableJurisdictionType(jurType)
                    .accountingNature(nature)
                    .isRecoverable(true)
                    .isActive(true)
                    .build());
        }
    }

    private void ensureJurisdiction(Long accId, String code, String name, String country, String state, boolean isUt, String jurType, String treatment) {
        if (taxJurisdictionRepo.findByAccountIdAndJurisdictionCodeIgnoreCase(accId, code).isEmpty()) {
            taxJurisdictionRepo.save(TaxJurisdiction.builder()
                    .accountId(accId)
                    .jurisdictionCode(code)
                    .jurisdictionName(name)
                    .countryCode(country)
                    .stateCode(state)
                    .isUnionTerritory(isUt)
                    .jurisdictionType(jurType)
                    .defaultTaxTreatment(treatment)
                    .isActive(true)
                    .build());
        }
    }

    private void ensureTaxRule(Long accId, String ruleCode, String ruleName, String taxCode, String module, String txType, int priority) {
        if (taxRuleRepo.findByAccountIdAndRuleCodeIgnoreCase(accId, ruleCode).isEmpty()) {
            taxRuleRepo.save(TaxRule.builder()
                    .accountId(accId)
                    .ruleCode(ruleCode)
                    .ruleName(ruleName)
                    .taxCode(taxCode)
                    .applicableModule(module)
                    .transactionType(txType)
                    .priority(priority)
                    .effectiveFrom(LocalDate.of(2020, 1, 1))
                    .isActive(true)
                    .build());
        }
    }

    private void ensureAccountingMapping(Long accId, String taxCode, String compCode, String nature, String module, String direction, String coaAccountCode) {
        Optional<TaxAccountingMapping> existing = taxAccountingMappingRepo.findByAccountIdAndTaxCodeAndComponentCodeAndTaxNature(accId, taxCode, compCode, nature);
        if (existing.isEmpty()) {
            Long coaId = 0L;
            String coaName = compCode + " " + nature + " Account";
            taxAccountingMappingRepo.save(TaxAccountingMapping.builder()
                    .accountId(accId)
                    .taxCode(taxCode)
                    .componentCode(compCode)
                    .taxNature(nature)
                    .module(module)
                    .direction(direction)
                    .coaAccountId(coaId)
                    .coaAccountCode(coaAccountCode)
                    .coaAccountName(coaName)
                    .isActive(true)
                    .build());
        } else {
            TaxAccountingMapping m = existing.get();
            boolean dirty = false;
            if (m.getDirection() == null || m.getDirection().trim().isEmpty()) {
                m.setDirection(direction);
                dirty = true;
            }
            if (m.getModule() == null || m.getModule().trim().isEmpty()) {
                m.setModule(module);
                dirty = true;
            }
            if (dirty) taxAccountingMappingRepo.save(m);
        }
    }
}
