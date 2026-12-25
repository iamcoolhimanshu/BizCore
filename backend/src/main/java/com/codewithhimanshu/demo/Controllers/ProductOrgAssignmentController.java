package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductOrgAssignment;
import com.codewithhimanshu.demo.Services.ProductOrgAssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/products/{productId}/org-assignments")
@CrossOrigin("*")
public class ProductOrgAssignmentController {

	@Autowired
	private ProductOrgAssignmentService service;

	@GetMapping
	public List<ProductOrgAssignment> list(@PathVariable Integer productId) {
		return service.getAssignmentsForUi(productId);
	}


	@GetMapping("/ids")
	public Set<Long> listOrgIds(@PathVariable Integer productId) {
		return service.getAssignedOrgIds(productId);
	}

	@PostMapping
	public ResponseEntity<?> assign(@PathVariable Integer productId, @RequestBody Map<String, Object> body) {
		try {
			Long orgId = Long.valueOf(String.valueOf(body.get("orgId")));
			String orgName = body.get("orgName") != null ? String.valueOf(body.get("orgName")) : null;
			String assignedBy = body.get("assignedBy") != null ? String.valueOf(body.get("assignedBy")) : null;
			return ResponseEntity.ok(service.assign(productId, orgId, orgName, assignedBy));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}

	@DeleteMapping("/{orgId}")
	public ResponseEntity<Void> unassign(@PathVariable Integer productId, @PathVariable Long orgId) {
		service.unassign(productId, orgId);
		return ResponseEntity.noContent().build();
	}
}