package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadAuditLog;
import com.codewithhimanshu.leadscraping.repository.LeadAuditLogRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Missing Features doc, section 6 (Audit Logs - MEDIUM priority).
 *
 * Called from LeadMasterService (create/update/delete), DuplicateLeadService (duplicate
 * removed) and ExportService (export generated) so every change to a lead has a trail.
 * Failures here are swallowed (logging is best-effort and must never block the actual
 * business operation it is auditing).
 */
@Service
public class LeadAuditLogService {

	@Autowired
	private LeadAuditLogRepository repo;

	@Autowired
	private AppUserServiceImpl appUserService;

	public void log(Long leadId, String action, String oldValue, String newValue) {
		try {
			LeadAuditLog entry = new LeadAuditLog();
			entry.setLeadId(leadId);
			entry.setAction(action);
			entry.setOldValue(oldValue);
			entry.setNewValue(newValue);
			entry.setOrgId(orgId());
			try {
				entry.setPerformedBy(appUserService.getLoggedInUserId());
			} catch (Exception ignored) {
				// no authenticated user in context (e.g. scheduler/system action) - fine to leave null
			}
			repo.save(entry);
		} catch (Exception e) {
			System.err.println("[LeadAuditLogService] failed to record audit entry for lead " + leadId + " action "
					+ action + ": " + e.getMessage());
		}
	}

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<LeadAuditLog> getAll() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdOrderByPerformedAtDesc(org) : repo.findAll();
	}

	public List<LeadAuditLog> getByLead(Long leadId) {
		return repo.findByLeadIdOrderByPerformedAtDesc(leadId);
	}

	public List<LeadAuditLog> getByAction(String action) {
		Long org = orgId();
		return org != null ? repo.findByOrgIdAndActionOrderByPerformedAtDesc(org, action) : repo.findAll();
	}
}
