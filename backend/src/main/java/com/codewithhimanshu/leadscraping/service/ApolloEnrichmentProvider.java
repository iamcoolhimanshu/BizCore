package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadEnrichment;
import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Component
public class ApolloEnrichmentProvider implements EnrichmentProvider {

	@Value("${enrichment.apollo.api.key:}")
	private String apiKey;

	@Autowired
	private AppUserServiceImpl userService;

	private final RestTemplate restTemplate = new RestTemplate();
	private static final String URL = "https://api.apollo.io/v1/organizations/enrich";

	private String resolveApiKey() {
		try {
			AppUser user = userService.getLoggedInUser();
			if (user != null && user.getApolloApiKey() != null && !user.getApolloApiKey().isBlank()) {
				return user.getApolloApiKey();
			}
		} catch (Exception ignored) {
		}
		return apiKey;
	}

	@Override
	public String getProviderName() {
		return "APOLLO";
	}

	@Override
	public boolean isConfigured() {
		String resolvedKey = resolveApiKey();
		return resolvedKey != null && !resolvedKey.isBlank();
	}

	@Override
	@SuppressWarnings("unchecked")
	public LeadEnrichment enrich(LeadMaster lead) {
		LeadEnrichment e = new LeadEnrichment();
		e.setProvider(getProviderName());

		String resolvedKey = resolveApiKey();
		if (resolvedKey == null || resolvedKey.isBlank()) {
			e.setEnrichmentStatus("NOT_CONFIGURED");
			return e;
		}
		String domain = extractDomain(lead.getWebsite());
		if (domain == null) {
			e.setEnrichmentStatus("NOT_FOUND");
			e.setErrorMessage("Lead has no usable website/domain to look up");
			return e;
		}

		try {
			String url = UriComponentsBuilder.fromHttpUrl(URL).queryParam("domain", domain).toUriString();

			org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
			headers.set("X-Api-Key", resolvedKey);
			headers.set("Content-Type", "application/json");
			org.springframework.http.HttpEntity<Void> entity = new org.springframework.http.HttpEntity<>(headers);

			org.springframework.http.ResponseEntity<Map> response = restTemplate.exchange(url,
					org.springframework.http.HttpMethod.GET, entity, Map.class);
			Map<String, Object> body = response.getBody();
			Map<String, Object> org = body != null ? (Map<String, Object>) body.get("organization") : null;
			if (org == null) {
				e.setEnrichmentStatus("NOT_FOUND");
				return e;
			}

			Object employees = org.get("estimated_num_employees");
			Object revenue = org.get("annual_revenue");
			Object techList = org.get("technology_names") != null ? org.get("technology_names") : org.get("keywords");

			if (employees instanceof Number) {
				e.setEmployeeCount(((Number) employees).intValue());
				e.setCompanySize(bucketEmployeeCount(((Number) employees).intValue()));
			}
			if (revenue instanceof Number) {
				e.setAnnualRevenue(BigDecimal.valueOf(((Number) revenue).doubleValue()));
			}
			if (techList instanceof List) {
				e.setTechnologiesUsed(String.join(", ", (List<String>) techList));
			}
			e.setEnrichmentStatus("SUCCESS");
			return e;
		} catch (Exception ex) {
			e.setEnrichmentStatus("FAILED");
			e.setErrorMessage(ex.getMessage());
			return e;
		}
	}

	private String bucketEmployeeCount(int count) {
		if (count <= 10)
			return "1-10";
		if (count <= 50)
			return "11-50";
		if (count <= 200)
			return "51-200";
		if (count <= 1000)
			return "201-1000";
		return "1000+";
	}

	private String extractDomain(String website) {
		if (website == null || website.isBlank()) {
			return null;
		}
		return website.trim().toLowerCase().replaceFirst("^https?://", "").replaceFirst("^www\\.", "")
				.replaceFirst("/.*$", "");
	}
}