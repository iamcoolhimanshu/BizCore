package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.HeldSale;
import com.codewithhimanshu.demo.Services.PosHoldService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/pos/hold")
@CrossOrigin("*")
public class PosHoldController {

	@Autowired
	private PosHoldService service;

	/**
	 * PUT cart on hold. Frontend: POST /pos/hold
	 */
	@PostMapping("")
	public ResponseEntity<HeldSale> hold(@RequestBody HeldSale data) {
		return ResponseEntity.ok(service.hold(data));
	}

	/**
	 * Get all currently held (active) sales. Frontend: GET /pos/hold/active
	 */
	@GetMapping("/active")
	public ResponseEntity<List<HeldSale>> getActive() {
		return ResponseEntity.ok(service.getActive());
	}

	/**
	 * Count of currently held sales (for the badge on Hold Bills button). Frontend:
	 * GET /pos/hold/count
	 */
	@GetMapping("/count")
	public ResponseEntity<Map<String, Long>> getCount() {
		return ResponseEntity.ok(Map.of("held_count", service.getHeldCount()));
	}

	/**
	 * Get all held sales (any status). Frontend: GET /pos/hold
	 */
	@GetMapping("")
	public ResponseEntity<List<HeldSale>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	/**
	 * Resume a held sale — restores cart to POS and marks hold as Resumed.
	 * Frontend: PUT /pos/hold/{id}/resume
	 */
	@PutMapping("/{id}/resume")
	public ResponseEntity<?> resume(@PathVariable Integer id) {
		try {
			return ResponseEntity.ok(service.resume(id));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}

	/**
	 * Delete a held sale permanently. Frontend: DELETE /pos/hold/{id}
	 */
	@DeleteMapping("/{id}")
	public ResponseEntity<String> delete(@PathVariable Integer id) {
		service.deleteById(id);
		return ResponseEntity.ok("Held sale deleted: " + id);
	}
}