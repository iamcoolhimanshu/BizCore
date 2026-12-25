package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.ScraperJob;
import com.codewithhimanshu.leadscraping.service.ScraperJobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/jobs")
@CrossOrigin("*")
public class ScraperJobController {

	@Autowired
	private ScraperJobService service;

	@GetMapping("/getAll")
	public List<ScraperJob> getAll() {
		return service.getAll();
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<?> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@GetMapping("/byConfig/{configId}")
	public List<ScraperJob> byConfig(@PathVariable Long configId) {
		return service.getByConfig(configId);
	}

	/** Queues a job for an approved source. Body: { "triggeredBy": "manual" | "schedule" } */
	@PostMapping("/start/{configId}")
	public ResponseEntity<?> start(@PathVariable Long configId, @RequestBody(required = false) Map<String, String> body) {
		String triggeredBy = body != null ? body.getOrDefault("triggeredBy", "manual") : "manual";
		return ResponseEntity.ok(service.create(configId, triggeredBy));
	}

	@PutMapping("/{id}/running")
	public ResponseEntity<?> markRunning(@PathVariable Long id) {
		return ResponseEntity.ok(service.markRunning(id));
	}

	/** Body: { "found": 10, "created": 8, "failed": 2, "error": null } */
	@PutMapping("/{id}/complete")
	public ResponseEntity<?> complete(@PathVariable Long id, @RequestBody Map<String, Object> body) {
		int found = body.get("found") != null ? ((Number) body.get("found")).intValue() : 0;
		int created = body.get("created") != null ? ((Number) body.get("created")).intValue() : 0;
		int failed = body.get("failed") != null ? ((Number) body.get("failed")).intValue() : 0;
		String error = body.get("error") != null ? body.get("error").toString() : null;
		return ResponseEntity.ok(service.complete(id, found, created, failed, error));
	}

	@PostMapping("/{id}/retry")
	public ResponseEntity<?> retry(@PathVariable Long id) {
		return ResponseEntity.ok(service.retry(id));
	}
}
