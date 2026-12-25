package com.codewithhimanshu.leadsource.service;

import com.codewithhimanshu.leadsource.entity.LeadSourceMaster;
import com.codewithhimanshu.leadsource.repository.LeadSourceMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class LeadSourceMasterService {

	@Autowired
	private LeadSourceMasterRepository repo;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long getOrgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	/**
	 * Suggested Lead Source values from the CRM Lead Source Details guide, paired
	 * with a default Lead Channel for reporting.
	 */
	private static final List<String[]> DEFAULT_LEAD_SOURCES = Arrays.asList(new String[] { "Website", "Organic" },
			new String[] { "Referral", "Partner" }, new String[] { "Social Media", "Organic" },
			new String[] { "Google Ads", "Paid" }, new String[] { "Google Organic", "Organic" },
			new String[] { "Facebook Ads", "Paid" }, new String[] { "WhatsApp", "Organic" },
			new String[] { "Phone Inquiry", "Offline" }, new String[] { "Cold Calling", "Offline" },
			new String[] { "Cold Email", "Offline" }, new String[] { "Event or Trade Show", "Offline" },
			new String[] { "Partner or Channel Partner", "Partner" }, new String[] { "Purchased List", "Offline" },
			new String[] { "Other", "Offline" });

	// ---------------- CRUD ----------------

	public List<LeadSourceMaster> getAll() {
		Long orgId = getOrgId();
		return orgId != null ? repo.findByOrgId(orgId) : repo.findAll();
	}

	public LeadSourceMaster getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("Lead source not found: " + id));
	}

	public List<LeadSourceMaster> getActive() {
		Long orgId = getOrgId();
		return orgId != null ? repo.findByOrgIdAndSourceStatus(orgId, "Active")
				: repo.findBySourceStatusIgnoreCase("Active");
	}

	public List<LeadSourceMaster> getByChannel(String channel) {
		Long orgId = getOrgId();
		if (orgId != null) {
			return repo.findByOrgIdAndLeadChannel(orgId, channel);
		}
		return getAll().stream().filter(s -> channel.equalsIgnoreCase(s.getLeadChannel())).collect(Collectors.toList());
	}

	public LeadSourceMaster create(LeadSourceMaster source) {
		Long orgId = getOrgId();
		source.setOrgId(orgId);
		if (source.getSourceStatus() == null || source.getSourceStatus().isBlank()) {
			source.setSourceStatus("Active");
		}

		String detail = source.getLeadSourceDetail() == null ? "" : source.getLeadSourceDetail();
		if (orgId != null && repo.existsByOrgIdAndLeadSourceIgnoreCaseAndLeadSourceDetailIgnoreCase(orgId,
				source.getLeadSource(), detail)) {
			throw new RuntimeException("This Lead Source / Lead Source Detail combination already exists");
		}

		return repo.save(source);
	}

	public LeadSourceMaster update(Long id, LeadSourceMaster source) {
		LeadSourceMaster existing = getById(id);

		existing.setLeadSource(source.getLeadSource());
		existing.setLeadSourceDetail(source.getLeadSourceDetail());
		existing.setLeadChannel(source.getLeadChannel());
		existing.setCampaignName(source.getCampaignName());
		existing.setSourceVendor(source.getSourceVendor());
		existing.setUtmSource(source.getUtmSource());
		existing.setUtmMedium(source.getUtmMedium());
		existing.setUtmCampaign(source.getUtmCampaign());
		existing.setUtmTerm(source.getUtmTerm());
		existing.setUtmContent(source.getUtmContent());
		existing.setLandingPage(source.getLandingPage());
		existing.setSourceDate(source.getSourceDate());
		existing.setSourceCost(source.getSourceCost());
		existing.setRemarks(source.getRemarks());

		if (source.getSourceStatus() != null && !source.getSourceStatus().isBlank()) {
			existing.setSourceStatus(source.getSourceStatus());
		}

		return repo.save(existing);
	}

	public LeadSourceMaster updateStatus(Long id, String status) {
		LeadSourceMaster existing = getById(id);
		existing.setSourceStatus(status);
		return repo.save(existing);
	}

	public void delete(Long id) {
		repo.deleteById(id);
	}

	public List<String> getLeadSourceValues() {
		return getActive().stream().map(LeadSourceMaster::getLeadSource).filter(Objects::nonNull).distinct().sorted()
				.collect(Collectors.toList());
	}

	public List<String> getLeadSourceDetailValues(String leadSource) {
		return getActive().stream().filter(s -> leadSource == null || leadSource.equalsIgnoreCase(s.getLeadSource()))
				.map(LeadSourceMaster::getLeadSourceDetail).filter(d -> d != null && !d.isBlank()).distinct().sorted()
				.collect(Collectors.toList());
	}

	/** Lead Channel values: Paid, Organic, Offline, Partner. */
	public List<String> getLeadChannelValues() {
		return Arrays.asList("Paid", "Organic", "Offline", "Partner");
	}

	public List<LeadSourceMaster> seedDefaults() {
		Long orgId = getOrgId();
		List<LeadSourceMaster> created = new ArrayList<>();

		for (String[] entry : DEFAULT_LEAD_SOURCES) {
			String leadSource = entry[0];
			String channel = entry[1];

			boolean exists = orgId != null && repo.existsByOrgIdAndLeadSourceIgnoreCase(orgId, leadSource);

			if (!exists) {
				LeadSourceMaster source = new LeadSourceMaster();
				source.setLeadSource(leadSource);
				source.setLeadChannel(channel);
				source.setSourceStatus("Active");
				source.setOrgId(orgId);
				created.add(repo.save(source));
			}
		}
		return created;
	}
}