package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadAuditLog;
import com.codewithhimanshu.leadscraping.service.LeadAuditLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Missing Features doc, section 6 (Audit Logs) + section 7 (RBAC - view restricted to admins). */
@RestController
@RequestMapping("/leadscraping/audit-logs")
@CrossOrigin("*")
@PreAuthorize("hasAnyRole('ADMIN','LEAD_MANAGER')")
public class LeadAuditLogController {

	@Autowired
	private LeadAuditLogService service;

	@GetMapping("/getAll")
	public List<LeadAuditLog> getAll() {
		return service.getAll();
	}

	@GetMapping("/lead/{leadId}")
	public List<LeadAuditLog> byLead(@PathVariable Long leadId) {
		return service.getByLead(leadId);
	}

	@GetMapping("/action/{action}")
	public List<LeadAuditLog> byAction(@PathVariable String action) {
		return service.getByAction(action);
	}
}
