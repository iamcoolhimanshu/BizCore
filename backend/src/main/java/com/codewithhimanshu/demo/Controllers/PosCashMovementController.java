package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.PosCashMovement;
import com.codewithhimanshu.demo.Services.PosCashMovementService;

@RestController
@RequestMapping("/pos/cash-movement")
@CrossOrigin("*")
public class PosCashMovementController {

	@Autowired
	private PosCashMovementService service;

	@PostMapping("")
	public ResponseEntity<PosCashMovement> create(@RequestBody PosCashMovement data) {
		return ResponseEntity.ok(service.save(data));
	}

	@GetMapping("")
	public ResponseEntity<List<PosCashMovement>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@GetMapping("/shift/{shiftId}")
	public ResponseEntity<List<PosCashMovement>> getByShift(@PathVariable Integer shiftId) {
		return ResponseEntity.ok(service.getByShift(shiftId));
	}

	@GetMapping("/shift/{shiftId}/summary")
	public ResponseEntity<Map<String, Double>> shiftSummary(@PathVariable Integer shiftId) {
		return ResponseEntity.ok(Map.of("cash_in", service.sumCashIn(shiftId), "cash_out", service.sumCashOut(shiftId),
				"net", service.sumCashIn(shiftId) - service.sumCashOut(shiftId)));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> delete(@PathVariable Integer id) {
		service.deleteById(id);
		return ResponseEntity.ok("Cash movement deleted: " + id);
	}
}