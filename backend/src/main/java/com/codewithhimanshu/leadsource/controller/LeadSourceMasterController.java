package com.codewithhimanshu.leadsource.controller;

import com.codewithhimanshu.leadsource.entity.LeadSourceMaster;
import com.codewithhimanshu.leadsource.service.LeadSourceMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadsource/master")
public class LeadSourceMasterController {

	@Autowired
	private LeadSourceMasterService service;

	@GetMapping("/getAll")
	public List<LeadSourceMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<?> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@GetMapping("/active")
	public List<LeadSourceMaster> getActive() {
		return service.getActive();
	}

	@GetMapping("/byChannel/{channel}")
	public List<LeadSourceMaster> byChannel(@PathVariable String channel) {
		return service.getByChannel(channel);
	}

	@GetMapping("/values/lead-source")
	public List<String> leadSourceValues() {
		return service.getLeadSourceValues();
	}

	/** Distinct "Lead Source Detail" values, optionally filtered by Lead Source. */
	@GetMapping("/values/lead-source-detail")
	public List<String> leadSourceDetailValues(@RequestParam(required = false) String leadSource) {
		return service.getLeadSourceDetailValues(leadSource);
	}

	@GetMapping("/values/lead-channel")
	public List<String> leadChannelValues() {
		return service.getLeadChannelValues();
	}

	@PostMapping("/add")
	public ResponseEntity<?> create(@RequestBody LeadSourceMaster source) {
		return ResponseEntity.ok(service.create(source));
	}

	@PutMapping("/update/{id}")
	public ResponseEntity<?> update(@PathVariable Long id, @RequestBody LeadSourceMaster source) {
		return ResponseEntity.ok(service.update(id, source));
	}

	@PutMapping("/status/{id}")
	public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
		return ResponseEntity.ok(service.updateStatus(id, body.get("sourceStatus")));
	}

	@DeleteMapping("/delete/{id}")
	public ResponseEntity<?> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok(Map.of("message", "Lead source deleted successfully"));
	}

	@PostMapping("/seed-defaults")
	public ResponseEntity<?> seedDefaults() {
		List<LeadSourceMaster> created = service.seedDefaults();
		return ResponseEntity.ok(
				Map.of("message", "Default lead sources seeded", "createdCount", created.size(), "created", created));
	}
}