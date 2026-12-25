package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import com.codewithhimanshu.leadscraping.service.LeadMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/lead-master")
@CrossOrigin("*")
public class LeadMasterController {

	@Autowired
	private LeadMasterService service;

	@GetMapping("/getAll")
	public List<LeadMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/status/{status}")
	public List<LeadMaster> byStatus(@PathVariable String status) {
		return service.getByStatus(status);
	}

	@GetMapping("/duplicates")
	public List<LeadMaster> duplicates() {
		return service.getDuplicates();
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<?> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@PostMapping("/{id}/not-duplicate")
	public ResponseEntity<?> notDuplicate(@PathVariable Long id) {
		return ResponseEntity.ok(service.markNotDuplicate(id));
	}

	@PutMapping("/{id}/status")
	public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
		return ResponseEntity.ok(service.updateStatus(id, body.get("status")));
	}

	/** Lead Conversion Pipeline: LeadMaster -> Customer-track CRM Lead. */
	@PostMapping("/{id}/convert")
	public ResponseEntity<?> convert(@PathVariable Long id) {
		return ResponseEntity.ok(service.convertToLead(id));
	}

	/** Hard delete - admin only, always audited (Missing Features doc, sections 6 & 7). */
	@DeleteMapping("/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<?> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok(Map.of("deleted", true, "id", id));
	}
}
