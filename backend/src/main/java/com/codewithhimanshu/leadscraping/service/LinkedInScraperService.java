package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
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
public class LinkedInScraperService {

	@Value("${linkedin.connector.api.url:}")
	private String connectorApiUrl;

	@Value("${linkedin.connector.api.key:}")
	private String connectorApiKey;

	@Value("${linkedin.connector.callback.url:}")
	private String callbackUrl;

	private final RestTemplate restTemplate = new RestTemplate();
	private final ProfileExtractor profileExtractor = new ProfileExtractor();
	private final EventAttendeeExtractor eventAttendeeExtractor = new EventAttendeeExtractor();
	private final PostEngagementExtractor postEngagementExtractor = new PostEngagementExtractor();

	@Autowired
	private LeadCollectionJobService jobService;

	@Autowired
	private AppUserServiceImpl userService;

	private String resolveConnectorApiUrl() {
		try {
			AppUser user = userService.getLoggedInUser();
			if (user != null && user.getLinkedinConnectorApiUrl() != null
					&& !user.getLinkedinConnectorApiUrl().isBlank()) {
				return user.getLinkedinConnectorApiUrl();
			}
		} catch (Exception ignored) {
		}
		return connectorApiUrl;
	}

	private String resolveConnectorApiKey() {
		try {
			AppUser user = userService.getLoggedInUser();
			if (user != null && user.getLinkedinConnectorApiKey() != null
					&& !user.getLinkedinConnectorApiKey().isBlank()) {
				return user.getLinkedinConnectorApiKey();
			}
		} catch (Exception ignored) {
		}
		return connectorApiKey;
	}

	@Async("leadScrapingExecutor")
	@SuppressWarnings("unchecked")
	public CompletableFuture<LeadCollectionJob> trigger(Long jobId) {
		LeadCollectionJob job = jobService.getById(jobId);
		if (!"LINKEDIN".equals(job.getSourceType())) {
			throw new com.codewithhimanshu.leadscraping.exception.ValidationException(
					"Job " + jobId + " is not a LinkedIn collection job");
		}
		String resolvedUrl = resolveConnectorApiUrl();
		String resolvedKey = resolveConnectorApiKey();
		if (resolvedUrl == null || resolvedUrl.isBlank()) {
			return CompletableFuture
					.completedFuture(jobService.fail(jobId, "linkedin.connector.api.url is not configured"));
		}

		HttpHeaders headers = new HttpHeaders();
		headers.set("Authorization", "Bearer " + resolvedKey);
		headers.set("Content-Type", "application/json");

		Map<String, Object> payload = Map.of("collectionMode",
				job.getCollectionMode() == null ? "" : job.getCollectionMode(), "targetUrl",
				job.getTargetUrl() == null ? "" : job.getTargetUrl(), "engagementType",
				job.getEngagementType() == null ? "" : job.getEngagementType(), "keyword",
				job.getKeyword() == null ? "" : job.getKeyword(), "numberOfLeads",
				job.getNumberOfLeads() == null ? 50 : job.getNumberOfLeads(), "callbackUrl",
				callbackUrl == null ? "" : callbackUrl);

		try {
			ResponseEntity<Map> response = restTemplate.exchange(resolvedUrl, HttpMethod.POST,
					new HttpEntity<>(payload, headers), Map.class);
			Map<String, Object> body = response.getBody();
			String runId = body != null ? String.valueOf(body.get("runId")) : null;
			if (runId == null || runId.isBlank() || "null".equals(runId)) {
				return CompletableFuture.completedFuture(jobService.fail(jobId, "Connector did not return a run id"));
			}
			jobService.setExternalRunId(jobId, runId);
			return CompletableFuture.completedFuture(jobService.markRunning(jobId));
		} catch (Exception e) {
			return CompletableFuture.completedFuture(
					jobService.fail(jobId, "Failed to start LinkedIn connector run: " + e.getMessage()));
		}
	}

	public LeadCollectionJob handleCallback(String runId, List<Map<String, Object>> records) {
		LeadCollectionJob job = jobService.findByExternalRunId(runId);

		List<RawLeadCapture> captures = new ArrayList<>();
		for (Map<String, Object> record : records) {
			RawLeadCapture r = mapRecord(job.getCollectionMode(), record);
			r.setLeadSourceCode("LINKEDIN");
			r.setSourceName("LinkedIn");
			r.setSourceUrl(job.getTargetUrl());
			captures.add(r);
		}

		jobService.ingestResults(job.getId(), captures);
		return jobService.complete(job.getId());
	}

	public LeadCollectionJob handleFailure(String runId, String errorMessage) {
		LeadCollectionJob job = jobService.findByExternalRunId(runId);
		return jobService.fail(job.getId(), errorMessage);
	}

	private RawLeadCapture mapRecord(String collectionMode, Map<String, Object> record) {
		if ("EVENT_ATTENDEES".equals(collectionMode)) {
			return eventAttendeeExtractor.extract(record);
		}
		if ("POST_ENGAGEMENT".equals(collectionMode)) {
			return postEngagementExtractor.extract(record);
		}
		return profileExtractor.extract(record);
	}
}