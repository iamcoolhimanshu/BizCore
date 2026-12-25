package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.codewithhimanshu.demo.Entity.OrgSetup;
import com.codewithhimanshu.demo.Services.OrgSetupService;

@RestController
@RequestMapping("/OrgSetup")
@CrossOrigin("*")
public class OrgSetupController {

	@Autowired
	private OrgSetupService service;

	@PostMapping("")
	public OrgSetup save(@RequestBody OrgSetup data) {
		return service.savedata(data);
	}

	@GetMapping("")
	public List<OrgSetup> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public OrgSetup getById(@PathVariable Integer id) {
		return service.getById(id);
	}

	@PutMapping("/{id}")
	public OrgSetup update(@RequestBody OrgSetup data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.deleteById(id);
	}

	@GetMapping("/approval/{orgId}")
	public Map<String, Object> getApprovalConfig(@PathVariable Long orgId) {
		String json = service.getApprovalConfigJson(orgId);
		if (json == null || json.isBlank())
			return Map.of();
		try {
			return new ObjectMapper().readValue(json, new TypeReference<Map<String, Object>>() {
			});
		} catch (Exception e) {
			return Map.of();
		}
	}

	@PutMapping("/approval/{orgId}")
	public OrgSetup saveApprovalConfig(@PathVariable Long orgId, @RequestBody Map<String, Object> config) {
		try {
			String json = new ObjectMapper().writeValueAsString(config);
			return service.saveApprovalConfigJson(orgId, json);
		} catch (Exception e) {
			throw new RuntimeException("Failed to save approval config", e);
		}
	}

	@GetMapping("/module-sequence-values/{orgId}/{moduleKey}")
	public List<String> getModuleSequenceValues(@PathVariable Long orgId, @PathVariable String moduleKey) {
		return java.util.Collections.emptyList();
	}
}