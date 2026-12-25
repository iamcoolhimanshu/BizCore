package com.codewithhimanshu.airuleengine.controller;

import com.codewithhimanshu.airuleengine.entity.AiApiMaster;
import com.codewithhimanshu.airuleengine.service.AiApiMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ai-rule-engine/api-tools")
@CrossOrigin("*")
public class AiApiMasterController {

	@Autowired
	private AiApiMasterService service;

	@GetMapping
	public List<AiApiMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/active")
	public List<AiApiMaster> getActive() {
		return service.getActive();
	}

	@GetMapping("/{id}")
	public AiApiMaster getById(@PathVariable Long id) {
		return service.getById(id);
	}

	@PostMapping
	public AiApiMaster create(@RequestBody AiApiMaster a) {
		return service.create(a);
	}

	@PutMapping("/{id}")
	public AiApiMaster update(@PathVariable Long id, @RequestBody AiApiMaster a) {
		return service.update(id, a);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok().build();
	}

	@PatchMapping("/{id}/toggle")
	public AiApiMaster toggle(@PathVariable Long id) {
		return service.toggleActive(id);
	}
}
