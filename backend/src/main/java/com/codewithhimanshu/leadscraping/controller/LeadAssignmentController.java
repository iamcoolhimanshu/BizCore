package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadAssignment;
import com.codewithhimanshu.leadscraping.service.LeadAssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/lead-assignment")
@CrossOrigin("*")
public class LeadAssignmentController {

	@Autowired
	private LeadAssignmentService service;

	@GetMapping("/getAll")
	public List<LeadAssignment> getAll() {
		return service.getAll();
	}

	@GetMapping("/byLead/{leadId}")
	public List<LeadAssignment> byLead(@PathVariable Integer leadId) {
		return service.getByLead(leadId);
	}

	@GetMapping("/byUser/{userId}")
	public List<LeadAssignment> byUser(@PathVariable Long userId) {
		return service.getByUser(userId);
	}

	/** Body: { "leadId": 1, "userId": 5, "userName": "Sales Exec A" } */
	@PostMapping("/assign")
	public ResponseEntity<?> assign(@RequestBody Map<String, Object> body) {
		Integer leadId = ((Number) body.get("leadId")).intValue();
		Long userId = ((Number) body.get("userId")).longValue();
		String userName = (String) body.get("userName");
		return ResponseEntity.ok(service.assign(leadId, userId, userName));
	}

	@PostMapping("/reassign")
	public ResponseEntity<?> reassign(@RequestBody Map<String, Object> body) {
		Integer leadId = ((Number) body.get("leadId")).intValue();
		Long userId = ((Number) body.get("userId")).longValue();
		String userName = (String) body.get("userName");
		return ResponseEntity.ok(service.reassign(leadId, userId, userName));
	}

	@PutMapping("/{id}/status")
	public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
		return ResponseEntity.ok(service.updateStatus(id, body.get("status")));
	}
}
