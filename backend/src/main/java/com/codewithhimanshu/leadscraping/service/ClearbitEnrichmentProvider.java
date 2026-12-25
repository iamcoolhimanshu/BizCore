package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadEnrichment;
import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Component
public class ClearbitEnrichmentProvider implements EnrichmentProvider {

	@Value("${enrichment.clearbit.api.key:}")
	private String apiKey;

	private final RestTemplate restTemplate = new RestTemplate();
	private static final String URL = "https://company.clearbit.com/v2/companies/find";

	@Override
	public String getProviderName() {
		return "CLEARBIT";
	}

	@Override
	public boolean isConfigured() {
		return apiKey != null && !apiKey.isBlank();
	}

	@Override
	@SuppressWarnings("unchecked")
	public LeadEnrichment enrich(LeadMaster lead) {
		LeadEnrichment e = new LeadEnrichment();
		e.setProvider(getProviderName());

		if (!isConfigured()) {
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
			HttpHeaders headers = new HttpHeaders();
			headers.setBearerAuth(apiKey);
			String url = UriComponentsBuilder.fromHttpUrl(URL).queryParam("domain", domain).toUriString();
			ResponseEntity<Map> resp = restTemplate.exchange(url, HttpMethod.GET, new HttpEntity<>(headers), Map.class);
			Map<String, Object> body = resp.getBody();
			if (body == null) {
				e.setEnrichmentStatus("NOT_FOUND");
				return e;
			}

			Map<String, Object> metrics = (Map<String, Object>) body.get("metrics");
			if (metrics != null) {
				Object employees = metrics.get("employees");
				Object employeesRange = metrics.get("employeesRange");
				Object revenue = metrics.get("estimatedAnnualRevenue") != null ? metrics.get("estimatedAnnualRevenue")
						: metrics.get("annualRevenue");
				if (employees instanceof Number) {
					e.setEmployeeCount(((Number) employees).intValue());
				}
				if (employeesRange != null) {
					e.setCompanySize(String.valueOf(employeesRange));
				}
				if (revenue instanceof Number) {
					e.setAnnualRevenue(BigDecimal.valueOf(((Number) revenue).doubleValue()));
				}
			}
			Object tech = body.get("tech");
			if (tech instanceof List) {
				e.setTechnologiesUsed(String.join(", ", (List<String>) tech));
			}
			e.setEnrichmentStatus("SUCCESS");
			return e;
		} catch (Exception ex) {
			e.setEnrichmentStatus("FAILED");
			e.setErrorMessage(ex.getMessage());
			return e;
		}
	}

	private String extractDomain(String website) {
		if (website == null || website.isBlank()) {
			return null;
		}
		return website.trim().toLowerCase().replaceFirst("^https?://", "").replaceFirst("^www\\.", "")
				.replaceFirst("/.*$", "");
	}
}