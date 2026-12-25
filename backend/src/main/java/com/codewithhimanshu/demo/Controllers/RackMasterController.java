package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.RackMaster;
import com.codewithhimanshu.demo.Services.RackMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/warehouse/rack")
@CrossOrigin("*")
public class RackMasterController {

	@Autowired
	private RackMasterService service;

	@PostMapping("")
	public ResponseEntity<RackMaster> create(@RequestBody RackMaster data) {
		return ResponseEntity.ok(service.save(data));
	}

	@GetMapping("")
	public List<RackMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public ResponseEntity<RackMaster> getById(@PathVariable Integer id) {
		RackMaster r = service.getById(id);
		return r != null ? ResponseEntity.ok(r) : ResponseEntity.notFound().build();
	}

	@GetMapping("/warehouse/{warehouseId}")
	public List<RackMaster> getByWarehouse(@PathVariable Integer warehouseId) {
		return service.getByWarehouse(warehouseId);
	}

	@PutMapping("/{id}")
	public ResponseEntity<RackMaster> update(@RequestBody RackMaster data, @PathVariable Integer id) {
		return ResponseEntity.ok(service.update(data, id));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Integer id) {
		service.deleteById(id);
		return ResponseEntity.noContent().build();
	}
}