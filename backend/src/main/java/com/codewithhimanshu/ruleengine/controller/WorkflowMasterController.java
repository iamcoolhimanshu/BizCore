package com.codewithhimanshu.ruleengine.controller;

import com.codewithhimanshu.ruleengine.entity.WorkflowMaster;
import com.codewithhimanshu.ruleengine.service.WorkflowEngineService;
import com.codewithhimanshu.ruleengine.service.WorkflowMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/rule-engine/workflows")
@CrossOrigin("*")
public class WorkflowMasterController {

	@Autowired
	private WorkflowMasterService service;
	@Autowired
	private WorkflowEngineService engineService;

	/** GET /rule-engine/workflows */
	@GetMapping
	public List<WorkflowMaster> getAll() {
		return service.getAll();
	}

	/** GET /rule-engine/workflows/{id} */
	@GetMapping("/{id}")
	public WorkflowMaster getById(@PathVariable Long id) {
		return service.getById(id);
	}

	/** POST /rule-engine/workflows */
	@PostMapping
	public WorkflowMaster create(@RequestBody WorkflowMaster wf) {
		return service.create(wf);
	}

	/** PUT /rule-engine/workflows/{id} */
	@PutMapping("/{id}")
	public WorkflowMaster update(@PathVariable Long id, @RequestBody WorkflowMaster wf) {
		return service.update(id, wf);
	}

	/** DELETE /rule-engine/workflows/{id} */
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok().build();
	}

	@PostMapping("/engine/run")
	public ResponseEntity<Map<String, String>> runEngine() {
		engineService.processAllPendingEvents();
		return ResponseEntity.ok(Map.of("status", "Engine run complete"));
	}
}
