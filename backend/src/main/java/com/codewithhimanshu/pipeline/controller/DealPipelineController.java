package com.codewithhimanshu.pipeline.controller;

import com.codewithhimanshu.pipeline.entity.DealPipelineMaster;
import com.codewithhimanshu.pipeline.service.DealPipelineService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/DealPipeline")
@CrossOrigin("*")
public class DealPipelineController {

	@Autowired
	private DealPipelineService service;

	@GetMapping("")
	public List<DealPipelineMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/active")
	public List<DealPipelineMaster> getActive() {
		return service.getActive();
	}

	@GetMapping("/active/{buCode}/{productCode}")
	public ResponseEntity<?> getActiveByBuAndProduct(@PathVariable String buCode, @PathVariable String productCode) {
		Optional<DealPipelineMaster> result = service.getActiveByBuAndProduct(buCode, productCode);
		if (result.isPresent()) {
			return ResponseEntity.ok(result.get());
		}
		// Fallback: return first active pipeline
		List<DealPipelineMaster> actives = service.getActive();
		if (!actives.isEmpty())
			return ResponseEntity.ok(actives.get(0));
		return ResponseEntity.notFound().build();
	}

	@GetMapping("/{id}")
	public DealPipelineMaster getById(@PathVariable Long id) {
		return service.getById(id);
	}

	@PostMapping("")
	public ResponseEntity<?> create(@RequestBody DealPipelineMaster pipeline) {
		try {
			return ResponseEntity.ok(service.create(pipeline));
		} catch (IllegalArgumentException e) {
			Map<String, String> error = new HashMap<>();
			error.put("message", e.getMessage());
			return ResponseEntity.badRequest().body(error);
		}
	}

	@PutMapping("/{id}")
	public DealPipelineMaster update(@PathVariable Long id, @RequestBody DealPipelineMaster pipeline) {
		return service.update(id, pipeline);
	}

	@PatchMapping("/{id}/activate")
	public DealPipelineMaster activate(@PathVariable Long id) {
		return service.toggleActive(id, true);
	}

	@PatchMapping("/{id}/deactivate")
	public DealPipelineMaster deactivate(@PathVariable Long id) {
		return service.toggleActive(id, false);
	}

	@PatchMapping("/{id}/toggle")
	public DealPipelineMaster toggle(@PathVariable Long id) {
		DealPipelineMaster p = service.getById(id);
		return service.toggleActive(id, !p.isActive());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
		service.delete(id);
		Map<String, String> resp = new HashMap<>();
		resp.put("message", "Pipeline deleted");
		return ResponseEntity.ok(resp);
	}

	@GetMapping("/stats")
	public Map<String, Object> getStats() {
		List<DealPipelineMaster> all = service.getAll();
		long active = all.stream().filter(DealPipelineMaster::isActive).count();
		Map<String, Object> stats = new HashMap<>();
		stats.put("total", all.size());
		stats.put("active", active);
		stats.put("inactive", all.size() - active);
		return stats;
	}
}