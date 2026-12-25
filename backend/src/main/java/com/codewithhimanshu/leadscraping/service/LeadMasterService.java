package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.demo.Entity.Leads;
import com.codewithhimanshu.demo.Repository.LeadsRepository;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import com.codewithhimanshu.leadscraping.exception.ValidationException;
import com.codewithhimanshu.leadscraping.repository.LeadMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class LeadMasterService {

	@Autowired
	private LeadMasterRepository repo;

	@Autowired
	private DuplicateLeadService duplicateLeadService;

	@Autowired
	private LeadsRepository leadsRepository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private LeadAuditLogService auditLogService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<LeadMaster> getAll() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdOrderByCreatedAtDesc(org) : repo.findAll();
	}

	public List<LeadMaster> getByStatus(String status) {
		Long org = orgId();
		return org != null ? repo.findByOrgIdAndStatus(org, status) : repo.findAll();
	}

	public List<LeadMaster> getDuplicates() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdAndDuplicateFlag(org, true) : repo.findAll();
	}

	public LeadMaster getById(Long id) {
		return repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Lead master record not found: " + id));
	}

	public LeadMaster promoteFromRawLead(RawLeadCapture raw) {
		boolean isNew = !repo.findByRawLeadCaptureId(raw.getId()).isPresent();
		LeadMaster master = repo.findByRawLeadCaptureId(raw.getId()).orElseGet(LeadMaster::new);

		master.setRawLeadCaptureId(raw.getId());
		master.setOrgId(raw.getOrgId());
		master.setSourceType(raw.getLeadSourceCode() != null ? raw.getLeadSourceCode() : raw.getCapturedByMethod());
		master.setCompanyName(raw.getExtractedCompany());
		master.setContactName(raw.getExtractedName());
		master.setEmail(blankToNull(raw.getExtractedEmail()));
		master.setPhone(blankToNull(raw.getExtractedPhone()));
		master.setWebsite(normalizeDomain(raw.getExtractedWebsite()));
		master.setIndustry(raw.getExtractedIndustry());
		master.setCity(raw.getExtractedCity());
		master.setState(raw.getExtractedState());
		master.setCountry(raw.getExtractedCountry());
		master.setLeadScore(raw.getLeadScore());
		master.setVerified("VALID".equals(raw.getValidationStatus()));

		DuplicateLeadService.DuplicateResult dup = duplicateLeadService.evaluate(master, master.getId());
		master.setDuplicateFlag(dup.duplicate);
		master.setDuplicateOfId(dup.matchedLeadMasterId);
		master.setMatchedDuplicateRule(dup.matchedRuleName);
		master.setStatus(dup.duplicate ? "DUPLICATE_REVIEW" : "VALIDATED");

		LeadMaster saved;
		try {
			saved = repo.save(master);
		} catch (DataIntegrityViolationException e) {

			master.setId(null);
			master.setDuplicateFlag(true);
			master.setMatchedDuplicateRule("DB_UNIQUE_CONSTRAINT");
			master.setStatus("DUPLICATE_REVIEW");
			master.setEmail(null);
			master.setPhone(null);
			master.setWebsite(null);
			saved = repo.save(master);
		}
		raw.setLeadMasterId(saved.getId());

		auditLogService.log(saved.getId(), isNew ? "LEAD_CREATED" : "LEAD_UPDATED", null,
				"status=" + saved.getStatus() + ", duplicateFlag=" + saved.getDuplicateFlag());
		return saved;
	}

	public LeadMaster markNotDuplicate(Long id) {
		LeadMaster m = getById(id);
		String oldValue = "duplicateFlag=true, matchedRule=" + m.getMatchedDuplicateRule();
		m.setDuplicateFlag(false);
		m.setDuplicateOfId(null);
		m.setMatchedDuplicateRule(null);
		m.setStatus("VALIDATED");
		LeadMaster saved = repo.save(m);
		auditLogService.log(id, "DUPLICATE_REMOVED", oldValue, "duplicateFlag=false");
		return saved;
	}

	public LeadMaster updateStatus(Long id, String status) {
		LeadMaster m = getById(id);
		String oldStatus = m.getStatus();
		m.setStatus(status);
		LeadMaster saved = repo.save(m);
		auditLogService.log(id, "LEAD_UPDATED", "status=" + oldStatus, "status=" + status);
		return saved;
	}

	public Leads convertToLead(Long id) {
		LeadMaster m = getById(id);
		if (Boolean.TRUE.equals(m.getDuplicateFlag())) {
			throw new ValidationException(
					"Cannot convert: record is flagged as a possible duplicate. Resolve it first.");
		}
		if (m.getConvertedLeadId() != null) {
			throw new ValidationException(
					"This lead master record was already converted (lead id " + m.getConvertedLeadId() + ")");
		}

		Leads lead = new Leads();
		String name = m.getContactName() == null ? "" : m.getContactName().trim();
		String[] parts = name.split("\\s+", 2);
		lead.setFirst_name(parts.length > 0 && !parts[0].isBlank() ? parts[0] : m.getCompanyName());
		lead.setLast_name(parts.length > 1 ? parts[1] : "");
		lead.setLeadName(name.isBlank() ? m.getCompanyName() : name);
		lead.setEmail(m.getEmail());
		lead.setMobile(m.getPhone());
		lead.setCompany(m.getCompanyName());
		lead.setWebsite(m.getWebsite());
		lead.setIndustry(m.getIndustry());
		lead.setState(m.getState());
		lead.setCountry(m.getCountry());
		lead.setSource_name(m.getSourceType());
		lead.setStatus("CAPTURED");
		lead.setLead_score(m.getLeadScore());
		lead.setAccountId(m.getOrgId());

		Leads savedLead = leadsRepository.save(lead);

		m.setConvertedLeadId(savedLead.getId());
		m.setConvertedAt(LocalDateTime.now());
		m.setStatus("CONVERTED");
		repo.save(m);

		auditLogService.log(id, "LEAD_UPDATED", "status=VALIDATED",
				"status=CONVERTED, convertedLeadId=" + savedLead.getId());
		return savedLead;
	}

	public void delete(Long id) {
		LeadMaster m = getById(id);
		String snapshot = "companyName=" + m.getCompanyName() + ", email=" + m.getEmail() + ", status=" + m.getStatus();
		repo.deleteById(id);
		auditLogService.log(id, "LEAD_DELETED", snapshot, null);
	}

	private String blankToNull(String s) {
		return (s == null || s.isBlank()) ? null : s;
	}

	private String normalizeDomain(String website) {
		if (website == null || website.isBlank()) {
			return null;
		}
		return website.trim().toLowerCase().replaceFirst("^https?://", "").replaceFirst("^www\\.", "")
				.replaceFirst("/$", "");
	}
}
