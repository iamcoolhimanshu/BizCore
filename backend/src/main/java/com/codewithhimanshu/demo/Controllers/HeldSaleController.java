package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.HeldSale;
import com.codewithhimanshu.demo.Services.HeldSaleService;

@RequestMapping("/pos/hold")
@CrossOrigin("*")
public class HeldSaleController {

	@Autowired
	private HeldSaleService service;

	@PostMapping("")
	public ResponseEntity<HeldSale> holdSale(@RequestBody HeldSale data) {
		return ResponseEntity.ok(service.holdSale(data));
	}

	@GetMapping("")
	public ResponseEntity<List<HeldSale>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@GetMapping("/active")
	public ResponseEntity<List<HeldSale>> getHeldSales() {
		return ResponseEntity.ok(service.getHeldSales());
	}

	@GetMapping("/count")
	public ResponseEntity<Map<String, Long>> countHeld() {
		return ResponseEntity.ok(Map.of("held_count", service.countHeld()));
	}

	@GetMapping("/{id}")
	public ResponseEntity<HeldSale> getById(@PathVariable Integer id) {
		HeldSale h = service.getById(id);
		return h != null ? ResponseEntity.ok(h) : ResponseEntity.notFound().build();
	}

	@PutMapping("/{id}/resume")
	public ResponseEntity<HeldSale> resumeSale(@PathVariable Integer id) {
		HeldSale h = service.resumeSale(id);
		return h != null ? ResponseEntity.ok(h) : ResponseEntity.notFound().build();
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> delete(@PathVariable Integer id) {
		service.deleteSale(id);
		return ResponseEntity.ok("Hold deleted: " + id);
	}
}