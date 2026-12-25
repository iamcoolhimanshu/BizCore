package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.ScraperConfig;
import com.codewithhimanshu.leadscraping.service.ScraperConfigService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/configs")
@CrossOrigin("*")
public class ScraperConfigController {

	@Autowired
	private ScraperConfigService service;

	@GetMapping("/getAll")
	public List<ScraperConfig> getAll() {
		return service.getAll();
	}

	@GetMapping("/active")
	public List<ScraperConfig> getActive() {
		return service.getActive();
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<?> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@PostMapping("/add")
	@PreAuthorize("hasAnyRole('ADMIN','LEAD_MANAGER')")
	public ResponseEntity<?> create(@RequestBody ScraperConfig config) {
		return ResponseEntity.ok(service.create(config));
	}

	@PutMapping("/update/{id}")
	@PreAuthorize("hasAnyRole('ADMIN','LEAD_MANAGER')")
	public ResponseEntity<?> update(@PathVariable Long id, @RequestBody ScraperConfig config) {
		return ResponseEntity.ok(service.update(id, config));
	}

	@PutMapping("/activate/{id}")
	@PreAuthorize("hasAnyRole('ADMIN','LEAD_MANAGER')")
	public ResponseEntity<?> activate(@PathVariable Long id) {
		return ResponseEntity.ok(service.setActive(id, true));
	}

	@PutMapping("/deactivate/{id}")
	@PreAuthorize("hasAnyRole('ADMIN','LEAD_MANAGER')")
	public ResponseEntity<?> deactivate(@PathVariable Long id) {
		return ResponseEntity.ok(service.setActive(id, false));
	}

	@DeleteMapping("/delete/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<?> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok(Map.of("message", "Scraper config deleted"));
	}
}
