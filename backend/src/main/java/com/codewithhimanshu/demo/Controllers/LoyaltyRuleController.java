package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.LoyaltyRule;
import com.codewithhimanshu.demo.Services.LoyaltyRuleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/LoyaltyRule")
@CrossOrigin("*")
public class LoyaltyRuleController {

	@Autowired
	private LoyaltyRuleService service;

	@PostMapping("")
	public ResponseEntity<LoyaltyRule> create(@RequestBody LoyaltyRule data) {
		return ResponseEntity.ok(service.save(data));
	}

	@GetMapping("")
	public ResponseEntity<List<LoyaltyRule>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@GetMapping("/active")
	public ResponseEntity<List<LoyaltyRule>> getActive() {
		return ResponseEntity.ok(service.getActiveRules());
	}

	@GetMapping("/{id}")
	public ResponseEntity<?> getById(@PathVariable Integer id) {
		LoyaltyRule rule = service.getById(id);
		if (rule == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(rule);
	}

	@PutMapping("/{id}")
	public ResponseEntity<LoyaltyRule> update(@RequestBody LoyaltyRule data, @PathVariable Integer id) {
		return ResponseEntity.ok(service.update(data, id));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
		service.delete(id);
		return ResponseEntity.ok(Map.of("message", "Rule deleted successfully"));
	}
}