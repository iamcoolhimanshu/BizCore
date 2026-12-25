package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.Voucher;
import com.codewithhimanshu.demo.Services.VoucherService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/Voucher")
@CrossOrigin("*")
public class VoucherController {

	@Autowired
	private VoucherService service;

	@PostMapping("")
	public ResponseEntity<Voucher> create(@RequestBody Voucher data) {
		return ResponseEntity.ok(service.save(data));
	}

	@GetMapping("")
	public ResponseEntity<List<Voucher>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@GetMapping("/{id}")
	public ResponseEntity<?> getById(@PathVariable Integer id) {
		Voucher v = service.getById(id);
		if (v == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(v);
	}

	@PutMapping("/{id}")
	public ResponseEntity<Voucher> update(@RequestBody Voucher data, @PathVariable Integer id) {
		return ResponseEntity.ok(service.update(data, id));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
		service.delete(id);
		return ResponseEntity.ok(Map.of("message", "Voucher deleted successfully"));
	}

	@PostMapping("/{id}/redeem")
	public ResponseEntity<?> redeem(@PathVariable Integer id) {
		try {
			Voucher updated = service.redeem(id);
			return ResponseEntity.ok(Map.of("success", true, "message", "Voucher redeemed successfully",
					"redeemed_count", updated.getRedeemed_count()));
		} catch (RuntimeException ex) {
			return ResponseEntity.badRequest().body(Map.of("success", false, "message", ex.getMessage()));
		}
	}
}