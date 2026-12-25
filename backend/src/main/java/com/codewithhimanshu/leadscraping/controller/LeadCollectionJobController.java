package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.dto.StartDirectoryJobRequest;
import com.codewithhimanshu.leadscraping.dto.StartLinkedInJobRequest;
import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import com.codewithhimanshu.leadscraping.service.ApolloLeadScraperService;
import com.codewithhimanshu.leadscraping.service.GoogleMapsScraperService;
import com.codewithhimanshu.leadscraping.service.LeadCollectionJobService;
import com.codewithhimanshu.leadscraping.service.LinkedInScraperService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/collection-jobs")
@CrossOrigin("*")
public class LeadCollectionJobController {

	@Autowired
	private LeadCollectionJobService service;

	@Autowired
	private GoogleMapsScraperService googleMapsScraperService;

	@Autowired
	private ApolloLeadScraperService apolloLeadScraperService;

	@Autowired
	private LinkedInScraperService linkedInScraperService;

	@GetMapping("/getAll")
	public List<LeadCollectionJob> getAll() {
		return service.getAll();
	}

	@GetMapping("/source/{sourceType}")
	public List<LeadCollectionJob> bySource(@PathVariable String sourceType) {
		return service.getBySource(sourceType);
	}

	@GetMapping("/status/{status}")
	public List<LeadCollectionJob> byStatus(@PathVariable String status) {
		return service.getByStatus(status);
	}

	/**
	 * Poll this for job progress/completion - the actual scraping runs
	 * asynchronously.
	 */
	@GetMapping("/get/{id}")
	public ResponseEntity<?> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	/**
	 * Google Maps / IndiaMART / JustDial / Yellow Pages style. Creates the job,
	 * then kicks off the collection in the background (Missing Features doc,
	 * section 2 - Async Processing) so this call returns immediately with a QUEUED
	 * job; poll GET /get/{id} for status. Optionally pass scheduleCron to make this
	 * a recurring job picked up by LeadScrapingScheduler.
	 *
	 * Body: { "sourceType": "GOOGLE_MAPS", "keyword": "wedding event planner",
	 * "city": "Kanpur", "state": "Uttar Pradesh", "country": "India",
	 * "numberOfLeads": 100, "scheduleCron": "0 0 6 * * *" }
	 *
	 * "sourceType": "APOLLO" runs the same shape of job through
	 * {@link ApolloLeadScraperService} instead (Apollo People Search: keyword = job
	 * title(s), category = industry/keyword, city/state/country = location).
	 */
	@PostMapping("/start-directory-job")
	@PreAuthorize("hasAnyRole('ADMIN','LEAD_MANAGER','SALES_MANAGER')")
	public ResponseEntity<?> startDirectoryJob(@Valid @RequestBody StartDirectoryJobRequest req) {
		LeadCollectionJob job = service.createDirectoryJob(req.getSourceType(), req.getKeyword(), req.getCategory(),
				req.getCity(), req.getState(), req.getCountry(), req.getNumberOfLeads(), req.getTriggeredBy(),
				req.getScheduleCron(), req.getDatabankId());

		if ("APOLLO".equals(job.getSourceType())) {
			apolloLeadScraperService.run(job.getId());
		} else {
			// GOOGLE_MAPS / IndiaMART / JustDial / Yellow Pages / Company Website
			// connectors
			// are onboarded behind the same GoogleMapsScraperService entry point today
			// (shared query/parse pipeline); source-specific connectors will replace this
			// once available.
			googleMapsScraperService.run(job.getId());
		}
		return ResponseEntity.accepted().body(job);
	}

	/**
	 * LinkedIn style: event attendees / post engagement (comments, likes,
	 * connections) / keyword-based profile search. Also runs asynchronously. Body:
	 * { "collectionMode": "EVENT_ATTENDEES" | "POST_ENGAGEMENT" | "PROFILE_SEARCH",
	 * "targetUrl": "...", "engagementType": "COMMENTS" | "LIKES" | "CONNECTIONS" |
	 * "ATTENDEES", "keyword": "...", "numberOfLeads": 50 }
	 */
	@PostMapping("/start-linkedin-job")
	@PreAuthorize("hasAnyRole('ADMIN','LEAD_MANAGER','SALES_MANAGER')")
	public ResponseEntity<?> startLinkedInJob(@Valid @RequestBody StartLinkedInJobRequest req) {
		LeadCollectionJob job = service.createLinkedInJob(req.getCollectionMode(), req.getTargetUrl(),
				req.getEngagementType(), req.getKeyword(), req.getNumberOfLeads(), req.getTriggeredBy(),
				req.getScheduleCron(), req.getDatabankId());
		linkedInScraperService.trigger(job.getId());
		return ResponseEntity.accepted().body(job);
	}

	@PutMapping("/{id}/running")
	public ResponseEntity<?> markRunning(@PathVariable Long id) {
		return ResponseEntity.ok(service.markRunning(id));
	}

	@PutMapping("/{id}/captcha-required")
	public ResponseEntity<?> markCaptchaRequired(@PathVariable Long id) {
		return ResponseEntity.ok(service.markCaptchaRequired(id));
	}

	/** Called once the admin/operator has manually solved the CAPTCHA. */
	@PutMapping("/{id}/resume-after-captcha")
	public ResponseEntity<?> resumeAfterCaptcha(@PathVariable Long id) {
		return ResponseEntity.ok(service.resumeAfterCaptcha(id));
	}

	/** Worker callback: push the records the automation collected for this job. */
	@PostMapping("/{id}/ingest-results")
	public ResponseEntity<?> ingestResults(@PathVariable Long id, @RequestBody List<RawLeadCapture> records) {
		return ResponseEntity.ok(service.ingestResults(id, records));
	}

	@PutMapping("/{id}/complete")
	public ResponseEntity<?> complete(@PathVariable Long id) {
		return ResponseEntity.ok(service.complete(id));
	}

	@PutMapping("/{id}/fail")
	public ResponseEntity<?> fail(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
		return ResponseEntity.ok(service.fail(id, body != null ? body.get("error") : null));
	}

	@PostMapping("/{id}/retry")
	@PreAuthorize("hasAnyRole('ADMIN','LEAD_MANAGER','SALES_MANAGER')")
	public ResponseEntity<?> retry(@PathVariable Long id) {
		return ResponseEntity.ok(service.retry(id));
	}
}