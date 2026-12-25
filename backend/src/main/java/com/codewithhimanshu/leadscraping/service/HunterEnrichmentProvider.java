package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadEnrichment;
import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Component
public class HunterEnrichmentProvider implements EnrichmentProvider {

	@Value("${enrichment.hunter.api.key:}")
	private String apiKey;

	private final RestTemplate restTemplate = new RestTemplate();
	private static final String URL = "https://api.hunter.io/v2/email-verifier";

	@Override
	public String getProviderName() {
		return "HUNTER";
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
		if (lead.getEmail() == null || lead.getEmail().isBlank()) {
			e.setEnrichmentStatus("NOT_FOUND");
			e.setErrorMessage("Lead has no email to verify");
			return e;
		}

		try {
			String url = UriComponentsBuilder.fromHttpUrl(URL).queryParam("email", lead.getEmail())
					.queryParam("api_key", apiKey).toUriString();
			Map<String, Object> response = restTemplate.getForObject(url, Map.class);
			Map<String, Object> data = response != null ? (Map<String, Object>) response.get("data") : null;
			String status = data != null ? (String) data.get("status") : null; // valid, invalid, accept_all, unknown...

			e.setEmailVerified("valid".equalsIgnoreCase(status) || "accept_all".equalsIgnoreCase(status));
			e.setEnrichmentStatus("SUCCESS");
			return e;
		} catch (Exception ex) {
			e.setEnrichmentStatus("FAILED");
			e.setErrorMessage(ex.getMessage());
			return e;
		}
	}
}