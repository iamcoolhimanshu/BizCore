package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadAddress;
import com.codewithhimanshu.leadscraping.service.LeadAddressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/lead-address")
@CrossOrigin("*")
public class LeadAddressController {

	@Autowired
	private LeadAddressService service;

	@GetMapping("/getAll")
	public List<LeadAddress> getAll() {
		return service.getAll();
	}

	@GetMapping("/byLead/{leadId}")
	public List<LeadAddress> byLead(@PathVariable Integer leadId) {
		return service.getByLead(leadId);
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<?> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@PostMapping("/add")
	public ResponseEntity<?> create(@RequestBody LeadAddress address) {
		return ResponseEntity.ok(service.create(address));
	}

	@PutMapping("/update/{id}")
	public ResponseEntity<?> update(@PathVariable Long id, @RequestBody LeadAddress address) {
		return ResponseEntity.ok(service.update(id, address));
	}

	@DeleteMapping("/delete/{id}")
	public ResponseEntity<?> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok(Map.of("message", "Lead address deleted"));
	}
}
