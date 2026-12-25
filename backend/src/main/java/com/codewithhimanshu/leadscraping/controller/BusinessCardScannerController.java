package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.service.BusinessCardOcrService;
import com.codewithhimanshu.leadscraping.service.LeadCollectionJobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/business-card")
@CrossOrigin("*")
public class BusinessCardScannerController {

	@Autowired
	private LeadCollectionJobService jobService;

	@Autowired
	private BusinessCardOcrService ocrService;

	@GetMapping("/status")
	public ResponseEntity<?> status() {
		return ResponseEntity.ok(Map.of("configured", ocrService.isConfigured()));
	}

	@PostMapping(value = "/scan", consumes = "multipart/form-data")
	@PreAuthorize("hasAnyRole('ADMIN','LEAD_MANAGER','SALES_MANAGER','SALES_REP')")
	public ResponseEntity<?> scan(@RequestParam("images") List<MultipartFile> images,
			@RequestParam(required = false) String city, @RequestParam(required = false) String state,
			@RequestParam(required = false) String country, @RequestParam(required = false) String triggeredBy,
			@RequestParam(required = false) Long databankId) {

		if (images == null || images.isEmpty()) {
			return ResponseEntity.badRequest().body(Map.of("error", "At least one business card image is required"));
		}
		LeadCollectionJob job = jobService.createUploadJob("OCR", images.size(), city, state, country, triggeredBy,
				databankId);
		LeadCollectionJob completed = ocrService.run(job.getId(), images);
		return ResponseEntity.ok(completed);
	}
}