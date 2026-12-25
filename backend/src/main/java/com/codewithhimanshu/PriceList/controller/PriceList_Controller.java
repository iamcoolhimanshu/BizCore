package com.codewithhimanshu.PriceList.controller;

import com.codewithhimanshu.PriceList.entity.*;
import com.codewithhimanshu.PriceList.service.PriceList_Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
public class PriceList_Controller {

	@Autowired
	private PriceList_Service service;

	@GetMapping("/api/price-lists")
	public List<PriceList_t> getAllPriceLists() {
		return service.getAllPriceLists();
	}

	@GetMapping("/api/price-lists/{id}")
	public ResponseEntity<PriceList_t> getPriceListById(@PathVariable Long id) {
		PriceList_t pl = service.getPriceListById(id);
		if (pl == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(pl);
	}

	@PostMapping("/api/price-lists")
	public PriceList_t createPriceList(@RequestBody PriceList_t data) {
		return service.savePriceList(data);
	}

	@PutMapping("/api/price-lists/{id}")
	public ResponseEntity<PriceList_t> updatePriceList(@PathVariable Long id, @RequestBody PriceList_t data) {
		PriceList_t updated = service.updatePriceList(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/api/price-lists/{id}")
	public ResponseEntity<Void> deletePriceList(@PathVariable Long id) {
		service.deletePriceList(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/api/price-list-items")
	public List<PriceListItem_t> getItemsByPriceListQuery(@RequestParam(name = "price_list_id") Long priceListId) {
		return service.getItemsByPriceList(priceListId);
	}

	@GetMapping("/api/price-lists/{priceListId}/items")
	public List<PriceListItem_t> getItemsByPriceList(@PathVariable Long priceListId) {
		return service.getItemsByPriceList(priceListId);
	}

	@PostMapping("/api/price-list-items")
	public PriceListItem_t addItem(@RequestBody PriceListItem_t item) {
		return service.saveItem(item);
	}

	@PutMapping("/api/price-list-items/{id}")
	public ResponseEntity<PriceListItem_t> updateItem(@PathVariable Long id, @RequestBody PriceListItem_t data) {
		PriceListItem_t updated = service.updateItem(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/api/price-list-items/{id}")
	public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
		service.deleteItem(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/api/discount-groups")
	public List<DiscountGroup_t> getAllDiscountGroups() {
		return service.getAllDiscountGroups();
	}

	@PostMapping("/api/discount-groups")
	public DiscountGroup_t createDiscountGroup(@RequestBody DiscountGroup_t data) {
		return service.saveDiscountGroup(data);
	}

	@PutMapping("/api/discount-groups/{id}")
	public ResponseEntity<DiscountGroup_t> updateDiscountGroup(@PathVariable Long id,
			@RequestBody DiscountGroup_t data) {
		DiscountGroup_t updated = service.updateDiscountGroup(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/api/discount-groups/{id}")
	public ResponseEntity<Void> deleteDiscountGroup(@PathVariable Long id) {
		service.deleteDiscountGroup(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/api/scheme-groups")
	public List<SchemeGroup_t> getAllSchemeGroups() {
		return service.getAllSchemeGroups();
	}

	@PostMapping("/api/scheme-groups")
	public SchemeGroup_t createSchemeGroup(@RequestBody SchemeGroup_t data) {
		return service.saveSchemeGroup(data);
	}

	@PutMapping("/api/scheme-groups/{id}")
	public ResponseEntity<SchemeGroup_t> updateSchemeGroup(@PathVariable Long id, @RequestBody SchemeGroup_t data) {
		SchemeGroup_t updated = service.updateSchemeGroup(id, data);
		if (updated == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/api/scheme-groups/{id}")
	public ResponseEntity<Void> deleteSchemeGroup(@PathVariable Long id) {
		service.deleteSchemeGroup(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/PriceList")
	public List<PriceList_t> getAllPriceListsLegacy() {
		return service.getAllPriceLists();
	}

	@GetMapping("/PriceList/{id}")
	public ResponseEntity<PriceList_t> getPriceListByIdLegacy(@PathVariable Long id) {
		return getPriceListById(id);
	}

	@PostMapping("/PriceList")
	public PriceList_t createPriceListLegacy(@RequestBody PriceList_t data) {
		return service.savePriceList(data);
	}

	@PutMapping("/PriceList/{id}")
	public ResponseEntity<PriceList_t> updatePriceListLegacy(@PathVariable Long id, @RequestBody PriceList_t data) {
		return updatePriceList(id, data);
	}

	@DeleteMapping("/PriceList/{id}")
	public ResponseEntity<Void> deletePriceListLegacy(@PathVariable Long id) {
		return deletePriceList(id);
	}
}