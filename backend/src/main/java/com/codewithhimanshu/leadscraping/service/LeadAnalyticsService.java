package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.demo.Entity.Leads;
import com.codewithhimanshu.demo.Repository.LeadsRepository;
import com.codewithhimanshu.leadscraping.repository.LeadCollectionJobRepository;
import com.codewithhimanshu.leadscraping.repository.RawLeadCaptureRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Powers the Analytics Dashboard from the PRD: total/hot/warm/cold leads, conversion rate,
 * source performance, city-wise reports, industry-wise reports.
 */
@Service
public class LeadAnalyticsService {

	@Autowired
	private LeadsRepository leadsRepository;

	@Autowired
	private RawLeadCaptureRepository rawLeadCaptureRepository;

	@Autowired
	private LeadCollectionJobRepository collectionJobRepository;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public Map<String, Object> getDashboard() {
		Long org = orgId();
		List<Leads> leads = org != null ? leadsRepository.findByAccountId(org) : leadsRepository.findAll();

		long total = leads.size();
		long hot = leads.stream().filter(l -> "HOT".equalsIgnoreCase(l.getLead_score_label())).count();
		long warm = leads.stream().filter(l -> "WARM".equalsIgnoreCase(l.getLead_score_label())).count();
		long cold = leads.stream().filter(l -> "COLD".equalsIgnoreCase(l.getLead_score_label())).count();

		long rawTotal = org != null ? rawLeadCaptureRepository.findByOrgIdOrderByCreatedAtDesc(org).size()
				: rawLeadCaptureRepository.findAll().size();
		long converted = org != null
				? rawLeadCaptureRepository.findByOrgIdAndProcessingStatus(org, "CONVERTED").size()
				: rawLeadCaptureRepository.findAll().stream()
						.filter(r -> "CONVERTED".equals(r.getProcessingStatus())).count();
		double conversionRate = rawTotal == 0 ? 0.0 : Math.round((converted * 10000.0) / rawTotal) / 100.0;

		Map<String, Object> result = new LinkedHashMap<>();
		result.put("totalLeads", total);
		result.put("hotLeads", hot);
		result.put("warmLeads", warm);
		result.put("coldLeads", cold);
		result.put("totalRawCaptures", rawTotal);
		result.put("convertedCount", converted);
		result.put("conversionRatePercent", conversionRate);
		result.put("sourcePerformance", sourcePerformance(org));
		result.put("cityWiseReport", groupCount(leads, l -> blankSafe(l.getGeoCityName())));
		result.put("industryWiseReport", groupCount(leads, l -> blankSafe(l.getIndustry())));
		return result;
	}

	private Map<String, Long> sourcePerformance(Long org) {
		List<com.codewithhimanshu.leadscraping.entity.LeadCollectionJob> jobs = org != null
				? collectionJobRepository.findByOrgIdOrderByCreatedAtDesc(org)
				: collectionJobRepository.findAll();
		return jobs.stream().collect(Collectors.groupingBy(
				j -> j.getSourceType() == null ? "UNKNOWN" : j.getSourceType(),
				Collectors.summingLong(j -> j.getRecordsCreated() == null ? 0 : j.getRecordsCreated())));
	}

	private Map<String, Long> groupCount(List<Leads> leads, java.util.function.Function<Leads, String> keyFn) {
		return leads.stream().collect(Collectors.groupingBy(keyFn, Collectors.counting()));
	}

	private String blankSafe(String s) {
		return (s == null || s.isBlank()) ? "Unknown" : s;
	}
}
