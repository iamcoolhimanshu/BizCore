package com.codewithhimanshu.partner.controller;

import com.codewithhimanshu.partner.entity.StoreMaster;
import com.codewithhimanshu.partner.service.PartnerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/store-masters")
@CrossOrigin("*")
public class StoreMasterController {

	@Autowired
	private PartnerService service;

	@GetMapping
	public List<StoreMaster> getAll() {
		return service.getAllStores();
	}

	@GetMapping("/{id}")
	public StoreMaster getById(@PathVariable Long id) {
		return service.getStoreById(id);
	}

	@PostMapping
	public StoreMaster create(@RequestBody StoreMaster store) {
		return service.createStore(store);
	}

	@PutMapping("/{id}")
	public StoreMaster update(@PathVariable Long id, @RequestBody StoreMaster store) {
		return service.updateStore(id, store);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.deleteStore(id);
		return ResponseEntity.ok().build();
	}
}