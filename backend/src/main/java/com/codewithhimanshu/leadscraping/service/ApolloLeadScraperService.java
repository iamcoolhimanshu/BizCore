package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class ApolloLeadScraperService {

	@Value("${apollo.people.search.api.key:${enrichment.apollo.api.key:}}")
	private String apiKey;

	private final RestTemplate restTemplate = new RestTemplate();
	private static final String SEARCH_URL = "https://api.apollo.io/v1/mixed_people/search";
	private static final int PAGE_SIZE = 25;

	@Autowired
	private LeadCollectionJobService jobService;

	@Autowired
	private AppUserServiceImpl userService;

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

	@Async("leadScrapingExecutor")
	public CompletableFuture<LeadCollectionJob> run(Long jobId) {
		LeadCollectionJob job = jobService.getById(jobId);
		String resolvedKey = resolveApiKey();
		if (resolvedKey == null || resolvedKey.isBlank()) {
			return CompletableFuture
					.completedFuture(jobService.fail(jobId, "apollo.people.search.api.key is not configured"));
		}

		jobService.markRunning(jobId);
		try {
			int wanted = job.getNumberOfLeads() == null ? 50 : job.getNumberOfLeads();
			List<RawLeadCapture> captures = new ArrayList<>();
			int page = 1;
			int totalPages = 1;

			while (captures.size() < wanted && page <= totalPages && page <= 40) {
				Map<String, Object> response = search(job, page, resolvedKey);
				List<Map<String, Object>> people = extractPeople(response);
				for (Map<String, Object> person : people) {
					if (captures.size() >= wanted) {
						break;
					}
					captures.add(toRawLeadCapture(job, person));
				}
				totalPages = extractTotalPages(response);
				page++;
				if (people.isEmpty()) {
					break;
				}
			}

			jobService.ingestResults(jobId, captures);
			return CompletableFuture.completedFuture(jobService.complete(jobId));
		} catch (Exception e) {
			return CompletableFuture
					.completedFuture(jobService.fail(jobId, "Apollo collection failed: " + e.getMessage()));
		}
	}

	@SuppressWarnings("unchecked")
	private Map<String, Object> search(LeadCollectionJob job, int page, String resolvedKey) {
		Map<String, Object> body = new java.util.HashMap<>();
		body.put("page", page);
		body.put("per_page", PAGE_SIZE);

		if (job.getKeyword() != null && !job.getKeyword().isBlank()) {
			body.put("person_titles", splitCsv(job.getKeyword()));
		}
		if (job.getCategory() != null && !job.getCategory().isBlank()) {
			body.put("q_keywords", job.getCategory());
		}
		String location = buildLocation(job);
		if (location != null) {
			body.put("organization_locations", List.of(location));
		}

		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);
		headers.set("Cache-Control", "no-cache");
		headers.set("X-Api-Key", resolvedKey);
		HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
		try {
			ResponseEntity<Map> response = restTemplate.exchange(SEARCH_URL, HttpMethod.POST, entity, Map.class);
			return response.getBody();
		} catch (org.springframework.web.client.HttpStatusCodeException e) {
			throw new RuntimeException(
					"Apollo API error " + e.getStatusCode().value() + ": " + e.getResponseBodyAsString(), e);
		}
	}

	private String buildLocation(LeadCollectionJob job) {
		StringBuilder loc = new StringBuilder();
		if (job.getCity() != null && !job.getCity().isBlank()) {
			loc.append(job.getCity());
		}
		if (job.getState() != null && !job.getState().isBlank()) {
			if (loc.length() > 0)
				loc.append(", ");
			loc.append(job.getState());
		}
		if (job.getCountry() != null && !job.getCountry().isBlank()) {
			if (loc.length() > 0)
				loc.append(", ");
			loc.append(job.getCountry());
		}
		return loc.length() == 0 ? null : loc.toString();
	}

	private List<String> splitCsv(String csv) {
		List<String> out = new ArrayList<>();
		for (String part : csv.split(",")) {
			if (!part.isBlank()) {
				out.add(part.trim());
			}
		}
		return out;
	}

	@SuppressWarnings("unchecked")
	private List<Map<String, Object>> extractPeople(Map<String, Object> response) {
		if (response == null) {
			return List.of();
		}
		Object people = response.get("people");
		return people instanceof List ? (List<Map<String, Object>>) people : List.of();
	}

	@SuppressWarnings("unchecked")
	private int extractTotalPages(Map<String, Object> response) {
		if (response == null) {
			return 1;
		}
		Object pagination = response.get("pagination");
		if (pagination instanceof Map) {
			Object totalPages = ((Map<String, Object>) pagination).get("total_pages");
			if (totalPages instanceof Number) {
				return ((Number) totalPages).intValue();
			}
		}
		return 1;
	}

	@SuppressWarnings("unchecked")
	private RawLeadCapture toRawLeadCapture(LeadCollectionJob job, Map<String, Object> person) {
		Map<String, Object> org = person.get("organization") instanceof Map
				? (Map<String, Object>) person.get("organization")
				: Map.of();

		RawLeadCapture r = new RawLeadCapture();
		r.setCapturedByMethod("SCRAPER");
		r.setLeadSourceCode("APOLLO");
		r.setSourceName("Apollo");
		r.setSourceUrl((String) person.get("linkedin_url"));

		String first = (String) person.get("first_name");
		String last = (String) person.get("last_name");
		r.setExtractedFirstName(first);
		r.setExtractedLastName(last);
		r.setExtractedName(join(first, last, (String) person.get("name")));
		r.setExtractedJobTitle((String) person.get("title"));
		r.setExtractedEmail((String) person.get("email"));
		r.setExtractedPhone(firstPhone(person.get("phone_numbers")));

		r.setExtractedCompany((String) org.get("name"));
		r.setExtractedWebsite((String) org.get("website_url"));
		r.setExtractedIndustry((String) org.get("industry"));
		r.setExtractedCity(person.get("city") != null ? (String) person.get("city") : job.getCity());
		r.setExtractedState(person.get("state") != null ? (String) person.get("state") : job.getState());
		r.setExtractedCountry(person.get("country") != null ? (String) person.get("country") : job.getCountry());

		r.setLinkedinProfileUrl((String) person.get("linkedin_url"));
		r.setCompanyLinkedinUrl((String) org.get("linkedin_url"));
		r.setCurrentCompany((String) org.get("name"));
		r.setBusinessCategory((String) org.get("industry"));
		return r;
	}

	@SuppressWarnings("unchecked")
	private String firstPhone(Object phoneNumbers) {
		if (phoneNumbers instanceof List && !((List<Object>) phoneNumbers).isEmpty()) {
			Object first = ((List<Object>) phoneNumbers).get(0);
			if (first instanceof Map) {
				Object number = ((Map<String, Object>) first).get("raw_number");
				return number != null ? number.toString() : null;
			}
		}
		return null;
	}

	private String join(String first, String last, String fallback) {
		String full = ((first == null ? "" : first) + " " + (last == null ? "" : last)).trim();
		return full.isBlank() ? fallback : full;
	}
}