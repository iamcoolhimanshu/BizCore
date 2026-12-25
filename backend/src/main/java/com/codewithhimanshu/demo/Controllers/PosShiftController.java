package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.PosShift;
import com.codewithhimanshu.demo.Services.PosShiftService;

@RestController
@RequestMapping("/pos/shift")
@CrossOrigin("*")
public class PosShiftController {

	@Autowired
	private PosShiftService service;

	@PostMapping("/open")
	public ResponseEntity<PosShift> openShift(@RequestBody PosShift data) {
		return ResponseEntity.ok(service.openShift(data));
	}

	@PutMapping("/{id}/close")
	public ResponseEntity<PosShift> closeShift(@PathVariable Integer id, @RequestBody PosShift closeData) {
		PosShift s = service.closeShift(id, closeData);
		return s != null ? ResponseEntity.ok(s) : ResponseEntity.notFound().build();
	}

	@GetMapping("")
	public ResponseEntity<List<PosShift>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@GetMapping("/open")
	public ResponseEntity<PosShift> getOpenShift(@RequestParam String terminal) {
		Optional<PosShift> s = service.getOpenShift(terminal);
		return s.map(ResponseEntity::ok).orElse(ResponseEntity.noContent().build());
	}

	@GetMapping("/{id}")
	public ResponseEntity<PosShift> getById(@PathVariable Integer id) {
		PosShift s = service.getById(id);
		return s != null ? ResponseEntity.ok(s) : ResponseEntity.notFound().build();
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> delete(@PathVariable Integer id) {
		service.deleteById(id);
		return ResponseEntity.ok("Shift deleted: " + id);
	}
}