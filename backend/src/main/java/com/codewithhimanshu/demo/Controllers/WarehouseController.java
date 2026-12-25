package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.Warehouse;
import com.codewithhimanshu.demo.Services.WarehouseService;

@RestController
@RequestMapping({"/Warehouse", "/warehouse_master"})
@CrossOrigin("*")
public class WarehouseController {

	@Autowired
	private WarehouseService service;

	@PostMapping("")
	public Warehouse save(@RequestBody Warehouse data) {
		return service.save(data);
	}

	@GetMapping({"", "/getAll", "/all"})
	public List<Warehouse> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public Warehouse getById(@PathVariable Integer id) {
		return service.getById(id);
	}

	@PutMapping("/{id}")
	public Warehouse update(@RequestBody Warehouse data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.deleteById(id);
	}
}