package com.codewithhimanshu.usersettings.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.codewithhimanshu.usersettings.entity.RoleMaster;
import com.codewithhimanshu.usersettings.service.RoleMasterService;

@RestController
@RequestMapping("/RoleMaster")
@CrossOrigin("*")
public class RoleMasterController {

	@Autowired
	private RoleMasterService service;

	@PostMapping("")
	public RoleMaster save(@RequestBody RoleMaster data) {
		return service.save(data);
	}

	@GetMapping("")
	public List<RoleMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/active")
	public List<RoleMaster> getActiveOnly() {
		return service.getActiveOnly();
	}

	@GetMapping("/{id}")
	public RoleMaster getById(@PathVariable Long id) {
		return service.getById(id);
	}

	@PutMapping("/{id}")
	public RoleMaster update(@RequestBody RoleMaster data, @PathVariable Long id) {
		return service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Long id) {
		service.deleteById(id);
	}
}