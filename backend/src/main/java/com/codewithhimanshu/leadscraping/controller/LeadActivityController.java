package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadActivity;
import com.codewithhimanshu.leadscraping.service.LeadActivityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/lead-activity")
@CrossOrigin("*")
public class LeadActivityController {

	@Autowired
	private LeadActivityService service;

	@GetMapping("/getAll")
	public List<LeadActivity> getAll() {
		return service.getAll();
	}

	@GetMapping("/byLead/{leadId}")
	public List<LeadActivity> byLead(@PathVariable Integer leadId) {
		return service.getByLead(leadId);
	}

	/** Body: { "leadId": 1, "activityType": "NOTE", "notes": "Called, interested", "createdBy": "user@x.com" } */
	@PostMapping("/add")
	public ResponseEntity<?> add(@RequestBody Map<String, Object> body) {
		Integer leadId = ((Number) body.get("leadId")).intValue();
		String activityType = (String) body.get("activityType");
		String notes = (String) body.get("notes");
		String createdBy = (String) body.get("createdBy");
		return ResponseEntity.ok(service.log(leadId, activityType, notes, createdBy));
	}
}
