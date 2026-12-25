package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.LeadDuplicateRule;
import com.codewithhimanshu.leadscraping.service.DuplicateLeadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/leadscraping/duplicate-rules")
@CrossOrigin("*")
public class LeadDuplicateRuleController {

	@Autowired
	private DuplicateLeadService service;

	@GetMapping("/getAll")
	public List<LeadDuplicateRule> getAll() {
		return service.getRules();
	}

	@PostMapping("/add")
	public ResponseEntity<?> create(@RequestBody LeadDuplicateRule rule) {
		return ResponseEntity.ok(service.createRule(rule));
	}

	@PutMapping("/update/{id}")
	public ResponseEntity<?> update(@PathVariable Long id, @RequestBody LeadDuplicateRule rule) {
		return ResponseEntity.ok(service.updateRule(id, rule));
	}

	@DeleteMapping("/delete/{id}")
	public ResponseEntity<?> delete(@PathVariable Long id) {
		service.deleteRule(id);
		return ResponseEntity.ok().build();
	}
}
