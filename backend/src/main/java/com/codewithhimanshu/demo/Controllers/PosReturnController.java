package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.PosReturn;
import com.codewithhimanshu.demo.Services.PosReturnService;

@RestController
@RequestMapping("/pos/return")
@CrossOrigin("*")
public class PosReturnController {

	@Autowired
	private PosReturnService service;

	@PostMapping("")
	public ResponseEntity<PosReturn> create(@RequestBody PosReturn data) {
		return ResponseEntity.ok(service.save(data));
	}

	@GetMapping("")
	public ResponseEntity<List<PosReturn>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@GetMapping("/status/{status}")
	public ResponseEntity<List<PosReturn>> getByStatus(@PathVariable String status) {
		return ResponseEntity.ok(service.getByStatus(status));
	}

	@GetMapping("/bill/{billRef}")
	public ResponseEntity<List<PosReturn>> getByBill(@PathVariable String billRef) {
		return ResponseEntity.ok(service.getByOriginalBill(billRef));
	}

	@GetMapping("/{id}")
	public ResponseEntity<PosReturn> getById(@PathVariable Integer id) {
		PosReturn r = service.getById(id);
		return r != null ? ResponseEntity.ok(r) : ResponseEntity.notFound().build();
	}

	@PutMapping("/{id}")
	public ResponseEntity<PosReturn> update(@RequestBody PosReturn data, @PathVariable Integer id) {
		return ResponseEntity.ok(service.update(data, id));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> delete(@PathVariable Integer id) {
		service.deleteById(id);
		return ResponseEntity.ok("Return deleted: " + id);
	}

	@GetMapping("/stats")
	public ResponseEntity<Map<String, Double>> stats() {
		return ResponseEntity.ok(Map.of("total_refunds", service.getTotalRefunds()));
	}
}