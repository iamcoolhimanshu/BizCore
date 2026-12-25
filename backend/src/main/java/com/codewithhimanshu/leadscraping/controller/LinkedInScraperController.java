package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.service.LeadCollectionJobService;
import com.codewithhimanshu.leadscraping.service.LinkedInScraperService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/linkedin")
@CrossOrigin("*")
public class LinkedInScraperController {

	@Autowired
	private LeadCollectionJobService jobService;

	@Autowired
	private LinkedInScraperService scraperService;

	@Value("${linkedin.connector.webhook.secret:}")
	private String webhookSecret;

	/**
	 * Body: { collectionMode, targetUrl, engagementType, keyword, numberOfLeads }
	 */
	@PostMapping("/collect")
	public ResponseEntity<?> createAndTrigger(@RequestBody Map<String, Object> body) {
		LeadCollectionJob job = jobService.createLinkedInJob((String) body.get("collectionMode"),
				(String) body.get("targetUrl"), (String) body.get("engagementType"), (String) body.get("keyword"),
				toInt(body.get("numberOfLeads")), "manual", toLong(body.get("databankId")));
		return ResponseEntity.ok(scraperService.trigger(job.getId()));
	}

	@PostMapping("/run/{jobId}")
	public ResponseEntity<?> run(@PathVariable Long jobId) {
		return ResponseEntity.ok(scraperService.trigger(jobId));
	}

	/**
	 * Called by the external automation connector when a run finishes. Protected by
	 * a shared secret (configured as {@code linkedin.connector.webhook.secret})
	 * sent in X-Webhook-Secret, since this endpoint has no user session to
	 * authenticate against.
	 */
	@PostMapping("/webhook/{runId}")
	@SuppressWarnings("unchecked")
	public ResponseEntity<?> webhook(@PathVariable String runId, @RequestBody Map<String, Object> body,
			@RequestHeader(value = "X-Webhook-Secret", required = false) String secret) {
		if (webhookSecret != null && !webhookSecret.isBlank() && !webhookSecret.equals(secret)) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "invalid webhook secret"));
		}

		String status = (String) body.get("status"); // SUCCESS or FAILED
		if ("FAILED".equalsIgnoreCase(status)) {
			return ResponseEntity.ok(scraperService.handleFailure(runId, (String) body.get("errorMessage")));
		}

		List<Map<String, Object>> records = (List<Map<String, Object>>) body.getOrDefault("records", List.of());
		return ResponseEntity.ok(scraperService.handleCallback(runId, records));
	}

	private Integer toInt(Object o) {
		if (o == null) {
			return null;
		}
		if (o instanceof Number) {
			return ((Number) o).intValue();
		}
		return Integer.parseInt(o.toString());
	}

	private Long toLong(Object o) {
		if (o == null) {
			return null;
		}
		if (o instanceof Number) {
			return ((Number) o).longValue();
		}
		return Long.parseLong(o.toString());
	}
}