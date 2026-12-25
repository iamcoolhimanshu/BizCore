package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadDuplicateRule;
import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import com.codewithhimanshu.leadscraping.repository.LeadDuplicateRuleRepository;
import com.codewithhimanshu.leadscraping.repository.LeadMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class DuplicateLeadService {

	public static final String RULE_EMAIL = "EMAIL";
	public static final String RULE_PHONE = "PHONE";
	public static final String RULE_WEBSITE = "WEBSITE";
	public static final String RULE_COMPANY_NAME = "COMPANY_NAME";

	@Autowired
	private LeadDuplicateRuleRepository ruleRepo;

	@Autowired
	private LeadMasterRepository leadMasterRepo;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public static class DuplicateResult {
		public boolean duplicate;
		public Long matchedLeadMasterId;
		public String matchedRuleName;

		public DuplicateResult(boolean duplicate, Long matchedLeadMasterId, String matchedRuleName) {
			this.duplicate = duplicate;
			this.matchedLeadMasterId = matchedLeadMasterId;
			this.matchedRuleName = matchedRuleName;
		}

		public static DuplicateResult none() {
			return new DuplicateResult(false, null, null);
		}
	}

	@PostConstruct
	public void ensureDefaultRules() {
		try {
			if (!ruleRepo.findByOrgIdIsNullOrderByPriorityAsc().isEmpty()) {
				return;
			}
			save(RULE_EMAIL, "Exact email match", 10, "EXACT");
			save(RULE_PHONE, "Exact phone match", 20, "EXACT");
			save(RULE_WEBSITE, "Exact website/domain match", 30, "EXACT");
			save(RULE_COMPANY_NAME, "Company name match (case-insensitive)", 40, "FUZZY");
		} catch (Exception e) {

		}
	}

	private void save(String type, String desc, int priority, String matchType) {
		LeadDuplicateRule r = new LeadDuplicateRule();
		r.setRuleName(type + "_DEFAULT");
		r.setRuleType(type);
		r.setDescription(desc);
		r.setPriority(priority);
		r.setEnabled(true);
		r.setMatchType(matchType);
		ruleRepo.save(r);
	}

	public List<LeadDuplicateRule> getRules() {
		Long org = orgId();
		List<LeadDuplicateRule> global = ruleRepo.findByOrgIdIsNullOrderByPriorityAsc();
		if (org == null) {
			return global;
		}
		List<LeadDuplicateRule> tenant = ruleRepo.findByOrgIdOrderByPriorityAsc(org);
		return tenant.isEmpty() ? global : tenant;
	}

	public LeadDuplicateRule createRule(LeadDuplicateRule in) {
		in.setId(null);
		in.setOrgId(orgId());
		if (in.getPriority() == null) {
			in.setPriority(100);
		}
		if (in.getEnabled() == null) {
			in.setEnabled(true);
		}
		return ruleRepo.save(in);
	}

	public LeadDuplicateRule updateRule(Long id, LeadDuplicateRule in) {
		LeadDuplicateRule existing = ruleRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Duplicate rule not found: " + id));
		existing.setRuleName(in.getRuleName());
		existing.setPriority(in.getPriority());
		existing.setEnabled(in.getEnabled());
		existing.setMatchType(in.getMatchType());
		existing.setDescription(in.getDescription());
		return ruleRepo.save(existing);
	}

	public void deleteRule(Long id) {
		ruleRepo.deleteById(id);
	}

	public DuplicateResult evaluate(LeadMaster candidate, Long excludeId) {
		Long org = candidate.getOrgId();
		List<LeadDuplicateRule> rules = new ArrayList<>(getRulesForOrg(org));

		for (LeadDuplicateRule rule : rules) {
			if (!Boolean.TRUE.equals(rule.getEnabled())) {
				continue;
			}
			Optional<LeadMaster> match = findMatch(org, rule.getRuleType(), candidate);
			if (match.isPresent() && !match.get().getId().equals(excludeId)) {
				return new DuplicateResult(true, match.get().getId(), rule.getRuleName());
			}
		}
		return DuplicateResult.none();
	}

	private List<LeadDuplicateRule> getRulesForOrg(Long org) {
		if (org != null) {
			List<LeadDuplicateRule> tenant = ruleRepo.findByOrgIdAndEnabledOrderByPriorityAsc(org, true);
			if (!tenant.isEmpty()) {
				return tenant;
			}
		}
		return ruleRepo.findByOrgIdIsNullOrderByPriorityAsc();
	}

	private Optional<LeadMaster> findMatch(Long org, String ruleType, LeadMaster candidate) {
		switch (ruleType) {
		case RULE_EMAIL:
			if (notBlank(candidate.getEmail())) {
				return leadMasterRepo.findFirstByOrgIdAndEmailIgnoreCase(org, candidate.getEmail().trim());
			}
			return Optional.empty();
		case RULE_PHONE:
			if (notBlank(candidate.getPhone())) {
				return leadMasterRepo.findFirstByOrgIdAndPhone(org, normalizePhone(candidate.getPhone()));
			}
			return Optional.empty();
		case RULE_WEBSITE:
			if (notBlank(candidate.getWebsite())) {
				return leadMasterRepo.findFirstByOrgIdAndWebsiteIgnoreCase(org,
						normalizeDomain(candidate.getWebsite()));
			}
			return Optional.empty();
		case RULE_COMPANY_NAME:
			if (notBlank(candidate.getCompanyName())) {
				return leadMasterRepo.findFirstByOrgIdAndCompanyNameIgnoreCase(org, candidate.getCompanyName().trim());
			}
			return Optional.empty();
		default:
			return Optional.empty();
		}
	}

	private boolean notBlank(String s) {
		return s != null && !s.isBlank();
	}

	private String normalizePhone(String phone) {
		return phone == null ? null : phone.replaceAll("[\\s.()-]", "");
	}

	private String normalizeDomain(String website) {
		if (website == null) {
			return null;
		}
		return website.trim().toLowerCase().replaceFirst("^https?://", "").replaceFirst("^www\\.", "")
				.replaceFirst("/$", "");
	}
}
