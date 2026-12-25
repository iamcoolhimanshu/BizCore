package com.codewithhimanshu.ruleengine.controller;

import com.codewithhimanshu.ruleengine.entity.RuleMaster;
import com.codewithhimanshu.ruleengine.service.RuleMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rule-engine/rules")
@CrossOrigin("*")
public class RuleMasterController {

	@Autowired
	private RuleMasterService service;

	@GetMapping
	public List<RuleMaster> getAll() {
		return service.getAll();
	}

	/** GET /rule-engine/rules/active */
	@GetMapping("/active")
	public List<RuleMaster> getAllActive() {
		return service.getAllActive();
	}

	/** GET /rule-engine/rules/{id} */
	@GetMapping("/{id}")
	public RuleMaster getById(@PathVariable Long id) {
		return service.getById(id);
	}

	/** POST /rule-engine/rules */
	@PostMapping
	public RuleMaster create(@RequestBody RuleMaster rule) {
		return service.create(rule);
	}

	/** PUT /rule-engine/rules/{id} */
	@PutMapping("/{id}")
	public RuleMaster update(@PathVariable Long id, @RequestBody RuleMaster rule) {
		return service.update(id, rule);
	}

	/** DELETE /rule-engine/rules/{id} */
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok().build();
	}

	/** PATCH /rule-engine/rules/{id}/toggle */
	@PatchMapping("/{id}/toggle")
	public RuleMaster toggle(@PathVariable Long id) {
		service.toggleActive(id);
		return service.getById(id);
	}

	@PostMapping("/match")
	public List<RuleMaster> matchRules(@RequestBody MatchRequestDto req) {
		return service.matchRules(req.getEntity(), req.getSubEntity(), req.getAction());
	}

	// ── Simple DTO class (replaces Java 16+ record) ──────────────────────────
	public static class MatchRequestDto {
		private String entity;
		private String subEntity;
		private String action;

		public MatchRequestDto() {
		}

		public String getEntity() {
			return entity;
		}

		public String getSubEntity() {
			return subEntity;
		}

		public String getAction() {
			return action;
		}

		public void setEntity(String entity) {
			this.entity = entity;
		}

		public void setSubEntity(String subEntity) {
			this.subEntity = subEntity;
		}

		public void setAction(String action) {
			this.action = action;
		}
	}
}