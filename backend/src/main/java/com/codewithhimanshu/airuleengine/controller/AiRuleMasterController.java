package com.codewithhimanshu.airuleengine.controller;

import com.codewithhimanshu.airuleengine.entity.AiRuleMaster;
import com.codewithhimanshu.airuleengine.service.AiRuleMasterService;
import com.codewithhimanshu.airuleengine.service.AiRuleEngineService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ai-rule-engine/rules")
@CrossOrigin("*")
public class AiRuleMasterController {

	@Autowired
	private AiRuleMasterService service;
	@Autowired
	private AiRuleEngineService engineService;

	@GetMapping
	public List<AiRuleMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/active")
	public List<AiRuleMaster> getActive() {
		return service.getActive();
	}

	@GetMapping("/{id}")
	public AiRuleMaster getById(@PathVariable Long id) {
		return service.getById(id);
	}

	@PostMapping
	public AiRuleMaster create(@RequestBody AiRuleMaster r) {
		return service.create(r);
	}

	@PutMapping("/{id}")
	public AiRuleMaster update(@PathVariable Long id, @RequestBody AiRuleMaster r) {
		return service.update(id, r);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok().build();
	}

	@PatchMapping("/{id}/toggle")
	public AiRuleMaster toggle(@PathVariable Long id) {
		return service.toggleActive(id);
	}

	@PostMapping("/run")
	public ResponseEntity<Map<String, Object>> runEngine() {
		Map<String, Object> result = engineService.runAllActiveRules();
		return ResponseEntity.ok(result);
	}
}
