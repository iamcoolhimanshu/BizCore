package com.codewithhimanshu.airuleengine.controller;

import com.codewithhimanshu.airuleengine.entity.AiAgentMaster;
import com.codewithhimanshu.airuleengine.service.AiAgentMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ai-rule-engine/agents")
@CrossOrigin("*")
public class AiAgentMasterController {

	@Autowired
	private AiAgentMasterService service;

	@GetMapping
	public List<AiAgentMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/active")
	public List<AiAgentMaster> getActive() {
		return service.getActive();
	}

	@GetMapping("/{id}")
	public AiAgentMaster getById(@PathVariable Long id) {
		return service.getById(id);
	}

	@PostMapping
	public AiAgentMaster create(@RequestBody AiAgentMaster a) {
		return service.create(a);
	}

	@PutMapping("/{id}")
	public AiAgentMaster update(@PathVariable Long id, @RequestBody AiAgentMaster a) {
		return service.update(id, a);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok().build();
	}

	@PatchMapping("/{id}/toggle")
	public AiAgentMaster toggle(@PathVariable Long id) {
		return service.toggleActive(id);
	}
}
