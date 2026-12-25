package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.PosInventoryTransaction;
import com.codewithhimanshu.demo.Services.PosInventoryTransactionService;

@RestController
@RequestMapping("/pos/inventory")
@CrossOrigin("*")
public class PosInventoryTransactionController {

	@Autowired
	private PosInventoryTransactionService service;

	@GetMapping("")
	public ResponseEntity<List<PosInventoryTransaction>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@GetMapping("/product/{productId}")
	public ResponseEntity<List<PosInventoryTransaction>> getByProduct(@PathVariable Integer productId) {
		return ResponseEntity.ok(service.getByProduct(productId));
	}

	@GetMapping("/ref/{ref}")
	public ResponseEntity<List<PosInventoryTransaction>> getByRef(@PathVariable String ref) {
		return ResponseEntity.ok(service.getByRef(ref));
	}
}