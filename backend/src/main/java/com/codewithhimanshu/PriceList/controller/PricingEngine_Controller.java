package com.codewithhimanshu.PriceList.controller;

import com.codewithhimanshu.PriceList.dto.PricingCalcRequest;
import com.codewithhimanshu.PriceList.dto.PricingCalcResponse;
import com.codewithhimanshu.PriceList.entity.*;
import com.codewithhimanshu.PriceList.service.PricingEngineMaster_Service;
import com.codewithhimanshu.PriceList.service.PricingProcedure_Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/pricing-engine")
public class PricingEngine_Controller {

	@Autowired
	private PricingEngineMaster_Service masterService;
	@Autowired
	private PricingProcedure_Service procedureService;

	@GetMapping("/condition-masters")
	public List<PricingConditionMaster_t> getAllConditionMasters() {
		return masterService.getAllConditionMasters();
	}

	@PostMapping("/condition-masters")
	public PricingConditionMaster_t createConditionMaster(@RequestBody PricingConditionMaster_t data) {
		return masterService.saveConditionMaster(data);
	}

	@PutMapping("/condition-masters/{id}")
	public ResponseEntity<PricingConditionMaster_t> updateConditionMaster(@PathVariable Long id,
			@RequestBody PricingConditionMaster_t data) {
		PricingConditionMaster_t updated = masterService.updateConditionMaster(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/condition-masters/{id}")
	public ResponseEntity<Void> deleteConditionMaster(@PathVariable Long id) {
		masterService.deleteConditionMaster(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/condition-headers")
	public List<PricingConditionHeader_t> getAllConditionHeaders() {
		return masterService.getAllConditionHeaders();
	}

	@GetMapping("/condition-headers/{id}")
	public ResponseEntity<PricingConditionHeader_t> getConditionHeaderById(@PathVariable Long id) {
		PricingConditionHeader_t h = masterService.getConditionHeaderById(id);
		if (h == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(h);
	}

	@PostMapping("/condition-headers")
	public PricingConditionHeader_t createConditionHeader(@RequestBody PricingConditionHeader_t data) {
		return masterService.saveConditionHeader(data);
	}

	@PutMapping("/condition-headers/{id}")
	public ResponseEntity<PricingConditionHeader_t> updateConditionHeader(@PathVariable Long id,
			@RequestBody PricingConditionHeader_t data) {
		PricingConditionHeader_t updated = masterService.updateConditionHeader(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/condition-headers/{id}")
	public ResponseEntity<Void> deleteConditionHeader(@PathVariable Long id) {
		masterService.deleteConditionHeader(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/condition-headers/{headerId}/details")
	public List<PricingConditionDetail_t> getDetailsByHeader(@PathVariable Long headerId) {
		return masterService.getDetailsByHeader(headerId);
	}

	@PostMapping("/condition-details")
	public PricingConditionDetail_t createConditionDetail(@RequestBody PricingConditionDetail_t data) {
		return masterService.saveConditionDetail(data);
	}

	@PutMapping("/condition-details/{id}")
	public ResponseEntity<PricingConditionDetail_t> updateConditionDetail(@PathVariable Long id,
			@RequestBody PricingConditionDetail_t data) {
		PricingConditionDetail_t updated = masterService.updateConditionDetail(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/condition-details/{id}")
	public ResponseEntity<Void> deleteConditionDetail(@PathVariable Long id) {
		masterService.deleteConditionDetail(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/schemes")
	public List<SchemeMaster_t> getAllSchemes() {
		return masterService.getAllSchemes();
	}

	@GetMapping("/schemes/{id}")
	public ResponseEntity<SchemeMaster_t> getSchemeById(@PathVariable Long id) {
		SchemeMaster_t s = masterService.getSchemeById(id);
		if (s == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(s);
	}

	@PostMapping("/schemes")
	public SchemeMaster_t createScheme(@RequestBody SchemeMaster_t data) {
		return masterService.saveScheme(data);
	}

	@PutMapping("/schemes/{id}")
	public ResponseEntity<SchemeMaster_t> updateScheme(@PathVariable Long id, @RequestBody SchemeMaster_t data) {
		SchemeMaster_t updated = masterService.updateScheme(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/schemes/{id}")
	public ResponseEntity<Void> deleteScheme(@PathVariable Long id) {
		masterService.deleteScheme(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/schemes/{schemeId}/rates")
	public List<SchemeRate_t> getRatesByScheme(@PathVariable Long schemeId) {
		return masterService.getRatesByScheme(schemeId);
	}

	@PostMapping("/scheme-rates")
	public SchemeRate_t createSchemeRate(@RequestBody SchemeRate_t data) {
		return masterService.saveSchemeRate(data);
	}

	@PutMapping("/scheme-rates/{id}")
	public ResponseEntity<SchemeRate_t> updateSchemeRate(@PathVariable Long id, @RequestBody SchemeRate_t data) {
		SchemeRate_t updated = masterService.updateSchemeRate(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/scheme-rates/{id}")
	public ResponseEntity<Void> deleteSchemeRate(@PathVariable Long id) {
		masterService.deleteSchemeRate(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/free-goods")
	public List<FreeGoods_t> getAllFreeGoods() {
		return masterService.getAllFreeGoods();
	}

	@PostMapping("/free-goods")
	public FreeGoods_t createFreeGoods(@RequestBody FreeGoods_t data) {
		return masterService.saveFreeGoods(data);
	}

	@PutMapping("/free-goods/{id}")
	public ResponseEntity<FreeGoods_t> updateFreeGoods(@PathVariable Long id, @RequestBody FreeGoods_t data) {
		FreeGoods_t updated = masterService.updateFreeGoods(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/free-goods/{id}")
	public ResponseEntity<Void> deleteFreeGoods(@PathVariable Long id) {
		masterService.deleteFreeGoods(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/order-discounts")
	public List<OrderDiscount_t> getAllOrderDiscounts() {
		return masterService.getAllOrderDiscounts();
	}

	@PostMapping("/order-discounts")
	public OrderDiscount_t createOrderDiscount(@RequestBody OrderDiscount_t data) {
		return masterService.saveOrderDiscount(data);
	}

	@PutMapping("/order-discounts/{id}")
	public ResponseEntity<OrderDiscount_t> updateOrderDiscount(@PathVariable Long id,
			@RequestBody OrderDiscount_t data) {
		OrderDiscount_t updated = masterService.updateOrderDiscount(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/order-discounts/{id}")
	public ResponseEntity<Void> deleteOrderDiscount(@PathVariable Long id) {
		masterService.deleteOrderDiscount(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/promotions")
	public List<PromotionCalendar_t> getAllPromotions() {
		return masterService.getAllPromotions();
	}

	@PostMapping("/promotions")
	public PromotionCalendar_t createPromotion(@RequestBody PromotionCalendar_t data) {
		return masterService.savePromotion(data);
	}

	@PutMapping("/promotions/{id}")
	public ResponseEntity<PromotionCalendar_t> updatePromotion(@PathVariable Long id,
			@RequestBody PromotionCalendar_t data) {
		PromotionCalendar_t updated = masterService.updatePromotion(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/promotions/{id}")
	public ResponseEntity<Void> deletePromotion(@PathVariable Long id) {
		masterService.deletePromotion(id);
		return ResponseEntity.ok().build();
	}

	@PostMapping("/calculate")
	public PricingCalcResponse calculate(@RequestBody PricingCalcRequest request) {
		return procedureService.calculate(request);
	}
}
