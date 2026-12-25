package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.BinMaster;
import com.codewithhimanshu.demo.Services.BinMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/warehouse/bin")
@CrossOrigin("*")
public class BinMasterController {

	@Autowired
	private BinMasterService service;

	@PostMapping("")
	public ResponseEntity<BinMaster> create(@RequestBody BinMaster data) {
		return ResponseEntity.ok(service.save(data));
	}

	@GetMapping("")
	public List<BinMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public ResponseEntity<BinMaster> getById(@PathVariable Integer id) {
		BinMaster b = service.getById(id);
		return b != null ? ResponseEntity.ok(b) : ResponseEntity.notFound().build();
	}

	@GetMapping("/rack/{rackId}")
	public List<BinMaster> getByRack(@PathVariable Integer rackId) {
		return service.getByRack(rackId);
	}

	@GetMapping("/warehouse/{warehouseId}")
	public List<BinMaster> getByWarehouse(@PathVariable Integer warehouseId) {
		return service.getByWarehouse(warehouseId);
	}

	@GetMapping("/warehouse/{warehouseId}/empty")
	public List<BinMaster> getEmptyBins(@PathVariable Integer warehouseId) {
		return service.getEmptyBins(warehouseId);
	}

	@PutMapping("/{id}")
	public ResponseEntity<BinMaster> update(@RequestBody BinMaster data, @PathVariable Integer id) {
		return ResponseEntity.ok(service.update(data, id));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Integer id) {
		service.deleteById(id);
		return ResponseEntity.noContent().build();
	}
}