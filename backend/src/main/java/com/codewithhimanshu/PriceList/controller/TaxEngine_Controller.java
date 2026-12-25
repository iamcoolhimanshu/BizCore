package com.codewithhimanshu.PriceList.controller;

import com.codewithhimanshu.PriceList.entity.*;
import com.codewithhimanshu.PriceList.repository.*;
import com.codewithhimanshu.PriceList.service.TaxEngine_Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/tax-engine")
public class TaxEngine_Controller {

	@Autowired
	private TaxRuleHeader_Repository taxRuleHeaderRepo;
	@Autowired
	private TaxRuleDetail_Repository taxRuleDetailRepo;
	@Autowired
	private ItemTaxMapping_Repository itemTaxMappingRepo;
	@Autowired
	private HsnMaster_Repository hsnMasterRepo;
	@Autowired
	private CustomerTaxProfile_Repository customerTaxProfileRepo;
	@Autowired
	private TaxEngine_Service taxEngineService;

	// ── Tax Rule Header ──
	@GetMapping("/rule-headers")
	public List<TaxRuleHeader_t> getAllRuleHeaders() {
		return taxRuleHeaderRepo.findAll();
	}

	@PostMapping("/rule-headers")
	public TaxRuleHeader_t createRuleHeader(@RequestBody TaxRuleHeader_t data) {
		return taxRuleHeaderRepo.save(data);
	}

	@PutMapping("/rule-headers/{id}")
	public ResponseEntity<TaxRuleHeader_t> updateRuleHeader(@PathVariable Long id, @RequestBody TaxRuleHeader_t data) {
		return taxRuleHeaderRepo.findById(id).map(existing -> {
			data.setId(id);
			return ResponseEntity.ok(taxRuleHeaderRepo.save(data));
		}).orElse(ResponseEntity.notFound().build());
	}

	@DeleteMapping("/rule-headers/{id}")
	public ResponseEntity<Void> deleteRuleHeader(@PathVariable Long id) {
		taxRuleHeaderRepo.deleteById(id);
		return ResponseEntity.ok().build();
	}

	// ── Tax Rule Detail ──
	@GetMapping("/rule-details")
	public List<TaxRuleDetail_t> getAllRuleDetails() {
		return taxRuleDetailRepo.findAll();
	}

	@GetMapping("/rule-details/by-header/{headerId}")
	public List<TaxRuleDetail_t> getRuleDetailsByHeader(@PathVariable Long headerId) {
		return taxRuleDetailRepo.findByTaxRuleHeaderIdAndIsActiveTrueOrderByPriorityDesc(headerId);
	}

	@PostMapping("/rule-details")
	public TaxRuleDetail_t createRuleDetail(@RequestBody TaxRuleDetail_t data) {
		return taxRuleDetailRepo.save(data);
	}

	@PutMapping("/rule-details/{id}")
	public ResponseEntity<TaxRuleDetail_t> updateRuleDetail(@PathVariable Long id, @RequestBody TaxRuleDetail_t data) {
		return taxRuleDetailRepo.findById(id).map(existing -> {
			data.setId(id);
			return ResponseEntity.ok(taxRuleDetailRepo.save(data));
		}).orElse(ResponseEntity.notFound().build());
	}

	@DeleteMapping("/rule-details/{id}")
	public ResponseEntity<Void> deleteRuleDetail(@PathVariable Long id) {
		taxRuleDetailRepo.deleteById(id);
		return ResponseEntity.ok().build();
	}

	// ── Item Tax Mapping ──
	@GetMapping("/item-mappings")
	public List<ItemTaxMapping_t> getAllItemMappings() {
		return itemTaxMappingRepo.findAll();
	}

	@PostMapping("/item-mappings")
	public ItemTaxMapping_t createItemMapping(@RequestBody ItemTaxMapping_t data) {
		return itemTaxMappingRepo.save(data);
	}

	@PutMapping("/item-mappings/{id}")
	public ResponseEntity<ItemTaxMapping_t> updateItemMapping(@PathVariable Long id, @RequestBody ItemTaxMapping_t data) {
		return itemTaxMappingRepo.findById(id).map(existing -> {
			data.setId(id);
			return ResponseEntity.ok(itemTaxMappingRepo.save(data));
		}).orElse(ResponseEntity.notFound().build());
	}

	@DeleteMapping("/item-mappings/{id}")
	public ResponseEntity<Void> deleteItemMapping(@PathVariable Long id) {
		itemTaxMappingRepo.deleteById(id);
		return ResponseEntity.ok().build();
	}

	// ── HSN Master ──
	@GetMapping("/hsn-master")
	public List<HsnMaster_t> getAllHsn() {
		return hsnMasterRepo.findAll();
	}

	@PostMapping("/hsn-master")
	public HsnMaster_t createHsn(@RequestBody HsnMaster_t data) {
		return hsnMasterRepo.save(data);
	}

	@PutMapping("/hsn-master/{id}")
	public ResponseEntity<HsnMaster_t> updateHsn(@PathVariable Long id, @RequestBody HsnMaster_t data) {
		return hsnMasterRepo.findById(id).map(existing -> {
			data.setId(id);
			return ResponseEntity.ok(hsnMasterRepo.save(data));
		}).orElse(ResponseEntity.notFound().build());
	}

	@DeleteMapping("/hsn-master/{id}")
	public ResponseEntity<Void> deleteHsn(@PathVariable Long id) {
		hsnMasterRepo.deleteById(id);
		return ResponseEntity.ok().build();
	}

	// ── Customer Tax Profile ──
	@GetMapping("/customer-tax-profiles")
	public List<CustomerTaxProfile_t> getAllCustomerTaxProfiles() {
		return customerTaxProfileRepo.findAll();
	}

	@PostMapping("/customer-tax-profiles")
	public CustomerTaxProfile_t createCustomerTaxProfile(@RequestBody CustomerTaxProfile_t data) {
		return customerTaxProfileRepo.save(data);
	}

	@PutMapping("/customer-tax-profiles/{id}")
	public ResponseEntity<CustomerTaxProfile_t> updateCustomerTaxProfile(@PathVariable Long id,
			@RequestBody CustomerTaxProfile_t data) {
		return customerTaxProfileRepo.findById(id).map(existing -> {
			data.setId(id);
			return ResponseEntity.ok(customerTaxProfileRepo.save(data));
		}).orElse(ResponseEntity.notFound().build());
	}

	@DeleteMapping("/customer-tax-profiles/{id}")
	public ResponseEntity<Void> deleteCustomerTaxProfile(@PathVariable Long id) {
		customerTaxProfileRepo.deleteById(id);
		return ResponseEntity.ok().build();
	}

	// ── Standalone tax calculation (for quick testing / single-line lookups) ──
	@GetMapping("/calculate")
	public TaxEngine_Service.TaxResult calculateTax(
			@RequestParam(required = false) Long productId,
			@RequestParam(required = false) String hsnCode,
			@RequestParam(required = false) Long customerId,
			@RequestParam(required = false) String originState,
			@RequestParam BigDecimal taxableAmount,
			@RequestParam(required = false) String onDate) {
		LocalDate date = onDate != null ? LocalDate.parse(onDate) : LocalDate.now();
		return taxEngineService.calculateTax(productId, hsnCode, customerId, originState, taxableAmount, date);
	}
}
