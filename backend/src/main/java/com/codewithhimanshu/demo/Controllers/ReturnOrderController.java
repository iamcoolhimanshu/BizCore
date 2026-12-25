package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.ReturnOrder;
import com.codewithhimanshu.demo.Services.ReturnOrderService;

/**
 * B2B Return Order REST Controller Base path: /b2b/return-order
 */
@RestController
@RequestMapping("/b2b/return-order")
@CrossOrigin("*")
public class ReturnOrderController {

	@Autowired
	private ReturnOrderService service;

	// POST /b2b/return-order
	@PostMapping("")
	public ResponseEntity<ReturnOrder> create(@RequestBody ReturnOrder data) {
		return ResponseEntity.ok(service.save(data));
	}

	// GET /b2b/return-order
	@GetMapping("")
	public ResponseEntity<List<ReturnOrder>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	// GET /b2b/return-order/{id}
	@GetMapping("/{id}")
	public ResponseEntity<ReturnOrder> getById(@PathVariable Integer id) {
		ReturnOrder found = service.getById(id);
		return found != null ? ResponseEntity.ok(found) : ResponseEntity.notFound().build();
	}

	// GET /b2b/return-order/status/{status}
	@GetMapping("/status/{status}")
	public ResponseEntity<List<ReturnOrder>> getByStatus(@PathVariable String status) {
		return ResponseEntity.ok(service.getByStatus(status));
	}

	// GET /b2b/return-order/search?q=...
	@GetMapping("/search")
	public ResponseEntity<List<ReturnOrder>> search(@RequestParam String q) {
		return ResponseEntity.ok(service.search(q));
	}

	// PUT /b2b/return-order/{id}
	@PutMapping("/{id}")
	public ResponseEntity<ReturnOrder> update(@RequestBody ReturnOrder data, @PathVariable Integer id) {
		return ResponseEntity.ok(service.update(data, id));
	}

	// DELETE /b2b/return-order/{id}
	@DeleteMapping("/{id}")
	public ResponseEntity<String> delete(@PathVariable Integer id) {
		service.deleteById(id);
		return ResponseEntity.ok("B2B Return Order deleted: " + id);
	}
}