package com.codewithhimanshu.usersettings.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.codewithhimanshu.usersettings.entity.LevelMaster;
import com.codewithhimanshu.usersettings.service.LevelMasterService;

@RestController
@RequestMapping("/LevelMaster")
@CrossOrigin("*")
public class LevelMasterController {

	@Autowired
	private LevelMasterService service;

	@PostMapping("")
	public LevelMaster save(@RequestBody LevelMaster data) {
		return service.save(data);
	}

	@GetMapping("")
	public List<LevelMaster> getAll() {
		return service.getAll();
	}

	@GetMapping("/active")
	public List<LevelMaster> getActiveOnly() {
		return service.getActiveOnly();
	}

	@GetMapping("/{id}")
	public LevelMaster getById(@PathVariable Long id) {
		return service.getById(id);
	}

	@PutMapping("/{id}")
	public LevelMaster update(@RequestBody LevelMaster data, @PathVariable Long id) {
		return service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Long id) {
		service.deleteById(id);
	}
}