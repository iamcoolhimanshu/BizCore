package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.service.GoogleMapsScraperService;
import com.codewithhimanshu.leadscraping.service.LeadCollectionJobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/leadscraping/google-maps")
@CrossOrigin("*")
public class GoogleMapsScraperController {

	@Autowired
	private LeadCollectionJobService jobService;

	@Autowired
	private GoogleMapsScraperService scraperService;

	@PostMapping("/collect")
	public ResponseEntity<?> createAndRun(@RequestBody Map<String, Object> body) {
		LeadCollectionJob job = jobService.createDirectoryJob("GOOGLE_MAPS", (String) body.get("keyword"),
				(String) body.get("category"), (String) body.get("city"), (String) body.get("state"),
				(String) body.get("country"), toInt(body.get("numberOfLeads")), "manual",
				toLong(body.get("databankId")));

		scraperService.run(job.getId());

		return ResponseEntity.status(HttpStatus.ACCEPTED).body(job);
	}

	@PostMapping("/run/{jobId}")
	public ResponseEntity<?> run(@PathVariable Long jobId) {
		scraperService.run(jobId);
		return ResponseEntity.status(HttpStatus.ACCEPTED).body(jobService.getById(jobId));
	}

	private Integer toInt(Object o) {
		return o == null ? null : ((Number) o).intValue();
	}

	private Long toLong(Object o) {
		return o == null ? null : ((Number) o).longValue();
	}
}