package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.InvSubinventory;
import com.codewithhimanshu.demo.Services.InvSubinventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/subinventory")
@CrossOrigin("*")
public class InvSubinventoryController {

	@Autowired
	private InvSubinventoryService service;

	@GetMapping("/getAll")
	public ResponseEntity<List<InvSubinventory>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@GetMapping("/getByOrg/{orgId}")
	public ResponseEntity<List<InvSubinventory>> getByOrg(@PathVariable String orgId) {
		return ResponseEntity.ok(service.getByOrg(orgId));
	}

	@GetMapping("/getByWarehouse/{warehouseId}")
	public ResponseEntity<List<InvSubinventory>> getByWarehouse(@PathVariable Integer warehouseId) {
		return ResponseEntity.ok(service.getByWarehouse(warehouseId));
	}

	@GetMapping("/getLocatorControlled/{orgId}")
	public ResponseEntity<List<InvSubinventory>> getLocatorControlled(@PathVariable String orgId) {
		return ResponseEntity.ok(service.getLocatorControlledByOrg(orgId));
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<InvSubinventory> getById(@PathVariable Integer id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@PostMapping("/save")
	public ResponseEntity<InvSubinventory> save(@RequestBody InvSubinventory sub) {
		return ResponseEntity.ok(service.save(sub));
	}

	@PutMapping("/update/{id}")
	public ResponseEntity<InvSubinventory> update(@PathVariable Integer id, @RequestBody InvSubinventory sub) {
		return ResponseEntity.ok(service.update(id, sub));
	}

	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> delete(@PathVariable Integer id) {
		service.delete(id);
		return ResponseEntity.ok("Subinventory deleted successfully");
	}
}