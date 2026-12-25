package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.LocatorMaster;
import com.codewithhimanshu.demo.Services.LocatorMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/locator-master")
@CrossOrigin("*")
public class LocatorMasterController {

	@Autowired
	private LocatorMasterService service;

	@GetMapping("/getAll")
	public ResponseEntity<List<LocatorMaster>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@GetMapping("/getBySubinventory/{subinventoryId}")
	public ResponseEntity<List<LocatorMaster>> getBySubinventory(@PathVariable Integer subinventoryId) {
		return ResponseEntity.ok(service.getBySubinventory(subinventoryId));
	}

	@GetMapping("/getActiveBySubinventory/{subinventoryId}")
	public ResponseEntity<List<LocatorMaster>> getActiveBySubinventory(@PathVariable Integer subinventoryId) {
		return ResponseEntity.ok(service.getActiveBySubinventory(subinventoryId));
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<LocatorMaster> getById(@PathVariable Integer id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@GetMapping("/empty/{subinventoryId}")
	public ResponseEntity<List<LocatorMaster>> getEmptyLocators(@PathVariable Integer subinventoryId) {
		return ResponseEntity.ok(service.getEmptyLocators(subinventoryId));
	}

	@PostMapping("/save")
	public ResponseEntity<LocatorMaster> save(@RequestBody LocatorMaster locator) {
		return ResponseEntity.ok(service.save(locator));
	}

	@PutMapping("/update/{id}")
	public ResponseEntity<LocatorMaster> update(@PathVariable Integer id, @RequestBody LocatorMaster locator) {
		return ResponseEntity.ok(service.update(id, locator));
	}

	@PutMapping("/deactivate/{id}")
	public ResponseEntity<String> deactivate(@PathVariable Integer id) {
		service.deactivate(id);
		return ResponseEntity.ok("Locator deactivated successfully");
	}

	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> delete(@PathVariable Integer id) {
		service.delete(id);
		return ResponseEntity.ok("Locator deleted successfully");
	}
}