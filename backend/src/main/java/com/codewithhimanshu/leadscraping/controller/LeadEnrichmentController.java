package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadEnrichment;
import com.codewithhimanshu.leadscraping.service.LeadEnrichmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/leadscraping/enrichment")
@CrossOrigin("*")
public class LeadEnrichmentController {

	@Autowired
	private LeadEnrichmentService service;

	@GetMapping("/history/{leadMasterId}")
	public List<LeadEnrichment> history(@PathVariable Long leadMasterId) {
		return service.getHistory(leadMasterId);
	}

	@PostMapping("/{leadMasterId}/run")
	public ResponseEntity<?> enrichAll(@PathVariable Long leadMasterId) {
		return ResponseEntity.ok(service.enrichAll(leadMasterId));
	}

	@PostMapping("/{leadMasterId}/run/{provider}")
	public ResponseEntity<?> enrichWithProvider(@PathVariable Long leadMasterId, @PathVariable String provider) {
		return ResponseEntity.ok(service.enrichWithProvider(leadMasterId, provider));
	}
}