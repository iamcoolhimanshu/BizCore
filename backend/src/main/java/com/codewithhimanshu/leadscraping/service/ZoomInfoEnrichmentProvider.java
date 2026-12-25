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

import java.math.BigDecimal;
import java.util.Map;

@Component
public class ZoomInfoEnrichmentProvider implements EnrichmentProvider {

	@Value("${enrichment.zoominfo.access.token:}")
	private String accessToken;

	private final RestTemplate restTemplate = new RestTemplate();
	private static final String URL = "https://api.zoominfo.com/lookup/company";

	@Override
	public String getProviderName() {
		return "ZOOMINFO";
	}

	@Override
	public boolean isConfigured() {
		return accessToken != null && !accessToken.isBlank();
	}

	@Override
	@SuppressWarnings("unchecked")
	public LeadEnrichment enrich(LeadMaster lead) {
		LeadEnrichment e = new LeadEnrichment();
		e.setProvider(getProviderName());

		if (!isConfigured()) {
			e.setEnrichmentStatus("NOT_CONFIGURED");
			e.setErrorMessage("No ZoomInfo access token configured (enrichment.zoominfo.access.token)");
			return e;
		}
		if (lead.getCompanyName() == null || lead.getCompanyName().isBlank()) {
			e.setEnrichmentStatus("NOT_FOUND");
			e.setErrorMessage("Lead has no company name to look up");
			return e;
		}

		try {
			HttpHeaders headers = new HttpHeaders();
			headers.setBearerAuth(accessToken);
			headers.set("Content-Type", "application/json");
			Map<String, Object> payload = Map.of("companyName", lead.getCompanyName(), "companyWebsite",
					lead.getWebsite() == null ? "" : lead.getWebsite());

			ResponseEntity<Map> resp = restTemplate.exchange(URL, HttpMethod.POST, new HttpEntity<>(payload, headers),
					Map.class);
			Map<String, Object> body = resp.getBody();
			if (body == null) {
				e.setEnrichmentStatus("NOT_FOUND");
				return e;
			}

			Object employees = body.get("employeeCount");
			Object revenue = body.get("revenue");
			if (employees instanceof Number) {
				e.setEmployeeCount(((Number) employees).intValue());
			}
			if (revenue instanceof Number) {
				e.setAnnualRevenue(BigDecimal.valueOf(((Number) revenue).doubleValue()));
			}
			e.setEnrichmentStatus("SUCCESS");
			return e;
		} catch (Exception ex) {
			e.setEnrichmentStatus("FAILED");
			e.setErrorMessage(ex.getMessage());
			return e;
		}
	}
}