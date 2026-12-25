package com.codewithhimanshu.tax.controller;

import com.codewithhimanshu.tax.dto.*;
import com.codewithhimanshu.tax.entity.*;
import com.codewithhimanshu.tax.service.TaxCalculationService;
import com.codewithhimanshu.tax.service.TaxConfigurationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*", maxAge = 3600)
@RequestMapping("/api/tax-engine")
public class EnterpriseTaxEngineController {

    @Autowired private TaxConfigurationService configService;
    @Autowired private TaxCalculationService calculationService;

    // ──────────────────────────────────────────────────────────────────────────
    // DASHBOARD & SEEDING
    // ──────────────────────────────────────────────────────────────────────────
    @GetMapping("/dashboard")
    public ResponseEntity<TaxDashboardSummaryDto> getDashboardSummary() {
        return ResponseEntity.ok(configService.getDashboardSummary());
    }

    @GetMapping("/snapshots")
    public ResponseEntity<List<TaxCalculationSnapshot>> getRecentSnapshots() {
        return ResponseEntity.ok(configService.getRecentSnapshots());
    }

    @PostMapping("/seed-defaults")
    public ResponseEntity<Map<String, Object>> seedDefaults() {
        Long accId = configService.resolveAccountId();
        configService.ensureDefaultTaxCatalogue(accId);
        return ResponseEntity.ok(Map.of(
                "status", "SUCCESS",
                "message", "Default Tax Catalogue ensured successfully for organization.",
                "accountId", accId
        ));
    }

    // ──────────────────────────────────────────────────────────────────────────
    // SIMULATION & CALCULATION ENGINE
    // ──────────────────────────────────────────────────────────────────────────
    @PostMapping("/simulate-calculation")
    public ResponseEntity<TaxCalculationResponseDto> simulateCalculation(@RequestBody TaxCalculationRequestDto req) {
        return ResponseEntity.ok(calculationService.calculateTax(req));
    }

    @PostMapping("/calculate-invoice")
    public ResponseEntity<TaxCalculationResponseDto> calculateInvoice(@RequestBody TaxCalculationRequestDto req) {
        return ResponseEntity.ok(calculationService.calculateInvoiceTax(req));
    }

    @GetMapping("/product-tax/{productId}")
    public ResponseEntity<Map<String, Object>> getProductTaxExplanation(@PathVariable Long productId) {
        return ResponseEntity.ok(calculationService.explainProductTax(productId, null));
    }

    @GetMapping("/product-options")
    public ResponseEntity<Map<String, Object>> searchProductOptions(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "false") boolean includeInactive,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(configService.searchProductOptions(query, includeInactive, page, size));
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX TYPES
    // ──────────────────────────────────────────────────────────────────────────
    @GetMapping("/types")
    public ResponseEntity<List<TaxType>> getAllTaxTypes() {
        return ResponseEntity.ok(configService.getAllTaxTypes());
    }

    @PostMapping("/types")
    public ResponseEntity<TaxType> createTaxType(@RequestBody TaxType body) {
        return ResponseEntity.ok(configService.saveTaxType(body));
    }

    @PutMapping("/types/{id}")
    public ResponseEntity<TaxType> updateTaxType(@PathVariable Long id, @RequestBody TaxType body) {
        body.setId(id);
        return ResponseEntity.ok(configService.saveTaxType(body));
    }

    @DeleteMapping("/types/{id}")
    public ResponseEntity<Void> deleteTaxType(@PathVariable Long id) {
        configService.deleteTaxType(id);
        return ResponseEntity.ok().build();
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX CODES
    // ──────────────────────────────────────────────────────────────────────────
    @GetMapping("/codes")
    public ResponseEntity<List<TaxCode>> getAllTaxCodes() {
        return ResponseEntity.ok(configService.getAllTaxCodes());
    }

    @GetMapping("/codes/{code}")
    public ResponseEntity<TaxCode> getTaxCode(@PathVariable String code) {
        return configService.getTaxCode(code)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/codes")
    public ResponseEntity<TaxCode> createTaxCode(@RequestBody TaxCode body) {
        return ResponseEntity.ok(configService.saveTaxCode(body));
    }

    @PutMapping("/codes/{id}")
    public ResponseEntity<TaxCode> updateTaxCode(@PathVariable Long id, @RequestBody TaxCode body) {
        body.setId(id);
        return ResponseEntity.ok(configService.saveTaxCode(body));
    }

    @DeleteMapping("/codes/{id}")
    public ResponseEntity<Void> deleteTaxCode(@PathVariable Long id) {
        configService.deleteTaxCode(id);
        return ResponseEntity.ok().build();
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX RATES
    // ──────────────────────────────────────────────────────────────────────────
    @GetMapping("/rates")
    public ResponseEntity<List<TaxRate>> getAllTaxRates(@RequestParam(required = false) String taxCode) {
        if (taxCode != null && !taxCode.isBlank()) {
            return ResponseEntity.ok(configService.getRatesForCode(taxCode));
        }
        return ResponseEntity.ok(configService.getAllTaxRates());
    }

    @PostMapping("/rates")
    public ResponseEntity<TaxRate> createTaxRate(@RequestBody TaxRate body) {
        return ResponseEntity.ok(configService.saveTaxRate(body));
    }

    @PutMapping("/rates/{id}")
    public ResponseEntity<TaxRate> updateTaxRate(@PathVariable Long id, @RequestBody TaxRate body) {
        body.setId(id);
        return ResponseEntity.ok(configService.saveTaxRate(body));
    }

    @DeleteMapping("/rates/{id}")
    public ResponseEntity<Void> deleteTaxRate(@PathVariable Long id) {
        configService.deleteTaxRate(id);
        return ResponseEntity.ok().build();
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX COMPONENTS
    // ──────────────────────────────────────────────────────────────────────────
    @GetMapping("/components")
    public ResponseEntity<List<TaxComponent>> getAllTaxComponents(@RequestParam(required = false) String parentTaxCode) {
        if (parentTaxCode != null && !parentTaxCode.isBlank()) {
            return ResponseEntity.ok(configService.getComponentsForTaxCode(parentTaxCode));
        }
        return ResponseEntity.ok(configService.getAllTaxComponents());
    }

    @PostMapping("/components")
    public ResponseEntity<TaxComponent> createTaxComponent(@RequestBody TaxComponent body) {
        return ResponseEntity.ok(configService.saveTaxComponent(body));
    }

    @PutMapping("/components/{id}")
    public ResponseEntity<TaxComponent> updateTaxComponent(@PathVariable Long id, @RequestBody TaxComponent body) {
        body.setId(id);
        return ResponseEntity.ok(configService.saveTaxComponent(body));
    }

    @DeleteMapping("/components/{id}")
    public ResponseEntity<Void> deleteTaxComponent(@PathVariable Long id) {
        configService.deleteTaxComponent(id);
        return ResponseEntity.ok().build();
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX JURISDICTIONS
    // ──────────────────────────────────────────────────────────────────────────
    @GetMapping("/jurisdictions")
    public ResponseEntity<List<TaxJurisdiction>> getAllTaxJurisdictions() {
        return ResponseEntity.ok(configService.getAllTaxJurisdictions());
    }

    @PostMapping("/jurisdictions")
    public ResponseEntity<TaxJurisdiction> createTaxJurisdiction(@RequestBody TaxJurisdiction body) {
        return ResponseEntity.ok(configService.saveTaxJurisdiction(body));
    }

    @PutMapping("/jurisdictions/{id}")
    public ResponseEntity<TaxJurisdiction> updateTaxJurisdiction(@PathVariable Long id, @RequestBody TaxJurisdiction body) {
        body.setId(id);
        return ResponseEntity.ok(configService.saveTaxJurisdiction(body));
    }

    @DeleteMapping("/jurisdictions/{id}")
    public ResponseEntity<Void> deleteTaxJurisdiction(@PathVariable Long id) {
        configService.deleteTaxJurisdiction(id);
        return ResponseEntity.ok().build();
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX RULES
    // ──────────────────────────────────────────────────────────────────────────
    @GetMapping("/rules")
    public ResponseEntity<List<TaxRule>> getAllTaxRules() {
        return ResponseEntity.ok(configService.getAllTaxRules());
    }

    @PostMapping("/rules")
    public ResponseEntity<TaxRule> createTaxRule(@RequestBody TaxRule body) {
        return ResponseEntity.ok(configService.saveTaxRule(body));
    }

    @PutMapping("/rules/{id}")
    public ResponseEntity<TaxRule> updateTaxRule(@PathVariable Long id, @RequestBody TaxRule body) {
        body.setId(id);
        return ResponseEntity.ok(configService.saveTaxRule(body));
    }

    @DeleteMapping("/rules/{id}")
    public ResponseEntity<Void> deleteTaxRule(@PathVariable Long id) {
        configService.deleteTaxRule(id);
        return ResponseEntity.ok().build();
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX EXEMPTIONS
    // ──────────────────────────────────────────────────────────────────────────
    @GetMapping("/exemptions")
    public ResponseEntity<List<TaxExemption>> getAllTaxExemptions() {
        return ResponseEntity.ok(configService.getAllTaxExemptions());
    }

    @PostMapping("/exemptions")
    public ResponseEntity<TaxExemption> createTaxExemption(@RequestBody TaxExemption body) {
        return ResponseEntity.ok(configService.saveTaxExemption(body));
    }

    @PutMapping("/exemptions/{id}")
    public ResponseEntity<TaxExemption> updateTaxExemption(@PathVariable Long id, @RequestBody TaxExemption body) {
        body.setId(id);
        return ResponseEntity.ok(configService.saveTaxExemption(body));
    }

    @DeleteMapping("/exemptions/{id}")
    public ResponseEntity<Void> deleteTaxExemption(@PathVariable Long id) {
        configService.deleteTaxExemption(id);
        return ResponseEntity.ok().build();
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TAX ACCOUNTING MAPPINGS (ARE / COA Integration)
    // ──────────────────────────────────────────────────────────────────────────
    @GetMapping("/accounting-mappings")
    public ResponseEntity<List<TaxAccountingMapping>> getAllAccountingMappings() {
        return ResponseEntity.ok(configService.getAllAccountingMappings());
    }

    @PostMapping("/accounting-mappings")
    public ResponseEntity<TaxAccountingMapping> createAccountingMapping(@RequestBody TaxAccountingMapping body) {
        return ResponseEntity.ok(configService.saveAccountingMapping(body));
    }

    @PutMapping("/accounting-mappings/{id}")
    public ResponseEntity<TaxAccountingMapping> updateAccountingMapping(@PathVariable Long id, @RequestBody TaxAccountingMapping body) {
        body.setId(id);
        return ResponseEntity.ok(configService.saveAccountingMapping(body));
    }

    @DeleteMapping("/accounting-mappings/{id}")
    public ResponseEntity<Void> deleteAccountingMapping(@PathVariable Long id) {
        configService.deleteAccountingMapping(id);
        return ResponseEntity.ok().build();
    }
}
