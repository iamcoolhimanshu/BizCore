package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.PosTransaction;
import com.codewithhimanshu.demo.Services.PosTransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/pos")
@CrossOrigin("*")
public class PosTransactionController {

	@Autowired
	private PosTransactionService service;

	// ── CREATE ────────────────────────────────────────────────────────────────

	@PostMapping("")
	public PosTransaction save(@RequestBody PosTransaction data) {
		return service.save(data);
	}

	// ── READ ──────────────────────────────────────────────────────────────────

	@GetMapping("")
	public List<PosTransaction> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public ResponseEntity<PosTransaction> getById(@PathVariable Integer id) {
		// Service doesn't expose getById, so fetch from getAll and filter
		return service.getAll().stream().filter(t -> t.getId().equals(id)).findFirst().map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}

	@GetMapping("/status/{status}")
	public List<PosTransaction> getByStatus(@PathVariable String status) {
		return service.getByStatus(status);
	}

	@GetMapping("/store/{storeId}")
	public List<PosTransaction> getByStore(@PathVariable String storeId) {
		return service.getByStore(storeId);
	}

	@GetMapping("/search")
	public List<PosTransaction> search(@RequestParam String q) {
		return service.search(q);
	}

	// ── KPI / ANALYTICS ───────────────────────────────────────────────────────

	@GetMapping("/revenue/total")
	public ResponseEntity<Map<String, Object>> getTotalRevenue() {
		Map<String, Object> result = new java.util.HashMap<>();
		result.put("total_revenue", service.getTotalRevenue());
		return ResponseEntity.ok(result);
	}

	@GetMapping("/kpi/today")
	public ResponseEntity<Map<String, Object>> getTodayKpi() {
		return ResponseEntity.ok(service.getTodayKpi());
	}

	// ── UPDATE ────────────────────────────────────────────────────────────────

	@PutMapping("/{id}")
	public PosTransaction update(@RequestBody PosTransaction data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	// ── DELETE ────────────────────────────────────────────────────────────────

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.deleteById(id);
	}
}