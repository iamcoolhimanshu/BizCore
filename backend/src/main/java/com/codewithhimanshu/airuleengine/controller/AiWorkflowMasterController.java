package com.codewithhimanshu.airuleengine.controller;

import com.codewithhimanshu.airuleengine.entity.AiWorkflowMaster;
import com.codewithhimanshu.airuleengine.service.AiWorkflowMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ai-rule-engine/workflows")
@CrossOrigin("*")
public class AiWorkflowMasterController {

	@Autowired
	private AiWorkflowMasterService service;

	@GetMapping
	public List<AiWorkflowMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/active")
	public List<AiWorkflowMaster> getActive() {
		return service.getActive();
	}

	@GetMapping("/{id}")
	public AiWorkflowMaster getById(@PathVariable Long id) {
		return service.getById(id);
	}

	@PostMapping
	public AiWorkflowMaster create(@RequestBody AiWorkflowMaster w) {
		return service.create(w);
	}

	@PutMapping("/{id}")
	public AiWorkflowMaster update(@PathVariable Long id, @RequestBody AiWorkflowMaster w) {
		return service.update(id, w);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok().build();
	}

	@PatchMapping("/{id}/toggle")
	public AiWorkflowMaster toggle(@PathVariable Long id) {
		return service.toggleActive(id);
	}
}
