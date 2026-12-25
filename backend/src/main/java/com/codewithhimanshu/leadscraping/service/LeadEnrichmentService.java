package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadEnrichment;
import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import com.codewithhimanshu.leadscraping.repository.LeadEnrichmentRepository;
import com.codewithhimanshu.leadscraping.repository.LeadMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LeadEnrichmentService {

	@Autowired
	private LeadEnrichmentRepository repo;

	@Autowired
	private LeadMasterRepository leadMasterRepo;

	@Autowired
	private HunterEnrichmentProvider hunter;

	@Autowired
	private ClearbitEnrichmentProvider clearbit;

	@Autowired
	private ApolloEnrichmentProvider apollo;

	@Autowired
	private ZoomInfoEnrichmentProvider zoomInfo;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	private List<EnrichmentProvider> providers() {
		return List.of(hunter, clearbit, apollo, zoomInfo);
	}

	public List<LeadEnrichment> getHistory(Long leadMasterId) {
		return repo.findByLeadId(leadMasterId);
	}

	/**
	 * Runs every configured provider against the lead and persists one merged
	 * record.
	 */
	public LeadEnrichment enrichAll(Long leadMasterId) {
		LeadMaster lead = leadMasterRepo.findById(leadMasterId)
				.orElseThrow(() -> new RuntimeException("Lead master record not found: " + leadMasterId));

		LeadEnrichment merged = new LeadEnrichment();
		merged.setLeadId(leadMasterId);
		merged.setOrgId(lead.getOrgId());

		StringBuilder providersUsed = new StringBuilder();
		StringBuilder errors = new StringBuilder();
		boolean anySuccess = false;

		for (EnrichmentProvider provider : providers()) {
			if (!provider.isConfigured()) {
				continue;
			}
			LeadEnrichment result = provider.enrich(lead);
			if ("SUCCESS".equals(result.getEnrichmentStatus())) {
				anySuccess = true;
				mergeInto(merged, result);
				providersUsed.append(providersUsed.length() > 0 ? "," : "").append(provider.getProviderName());
			} else if ("FAILED".equals(result.getEnrichmentStatus())) {
				errors.append(errors.length() > 0 ? "; " : "").append(provider.getProviderName()).append(": ")
						.append(result.getErrorMessage());
			}
		}

		merged.setProvider(providersUsed.length() > 0 ? providersUsed.toString() : "NONE");
		merged.setEnrichmentStatus(anySuccess ? "SUCCESS"
				: (providersUsed.length() == 0 && errors.length() == 0 ? "NOT_CONFIGURED" : "FAILED"));
		merged.setErrorMessage(errors.length() > 0 ? errors.toString() : null);

		LeadEnrichment saved = repo.save(merged);

		if (anySuccess) {
			lead.setStatus("ENRICHED");
			leadMasterRepo.save(lead);
		}
		return saved;
	}

	/**
	 * Runs a single named provider (APOLLO / CLEARBIT / HUNTER / ZOOMINFO) against
	 * the lead.
	 */
	public LeadEnrichment enrichWithProvider(Long leadMasterId, String providerName) {
		LeadMaster lead = leadMasterRepo.findById(leadMasterId)
				.orElseThrow(() -> new RuntimeException("Lead master record not found: " + leadMasterId));

		EnrichmentProvider provider = providers().stream()
				.filter(p -> p.getProviderName().equalsIgnoreCase(providerName)).findFirst()
				.orElseThrow(() -> new RuntimeException("Unknown enrichment provider: " + providerName));

		LeadEnrichment result = provider.enrich(lead);
		result.setLeadId(leadMasterId);
		result.setOrgId(lead.getOrgId());
		LeadEnrichment saved = repo.save(result);

		if ("SUCCESS".equals(result.getEnrichmentStatus())) {
			lead.setStatus("ENRICHED");
			leadMasterRepo.save(lead);
		}
		return saved;
	}

	private void mergeInto(LeadEnrichment target, LeadEnrichment source) {
		if (source.getEmailVerified() != null) {
			target.setEmailVerified(source.getEmailVerified());
		}
		if (source.getLinkedinVerified() != null) {
			target.setLinkedinVerified(source.getLinkedinVerified());
		}
		if (source.getCompanySize() != null) {
			target.setCompanySize(source.getCompanySize());
		}
		if (source.getEmployeeCount() != null) {
			target.setEmployeeCount(source.getEmployeeCount());
		}
		if (source.getAnnualRevenue() != null) {
			target.setAnnualRevenue(source.getAnnualRevenue());
		}
		if (source.getTechnologiesUsed() != null) {
			target.setTechnologiesUsed(source.getTechnologiesUsed());
		}
	}
}