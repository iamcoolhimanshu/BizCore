package com.codewithhimanshu.department.controller;

import com.codewithhimanshu.department.entity.Department;
import com.codewithhimanshu.department.service.DepartmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({ "/api/department", "/api/departments" })
@CrossOrigin(origins = "*", maxAge = 3600)
public class DepartmentController {

	@Autowired
	private DepartmentService departmentService;

	@GetMapping
	public ResponseEntity<List<Department>> getAll() {
		return ResponseEntity.ok(departmentService.getAll());
	}

	@GetMapping({ "/active", "/active-list" })
	public ResponseEntity<List<Department>> getActive() {
		return ResponseEntity.ok(departmentService.getActive());
	}

	@GetMapping("/{id}")
	public ResponseEntity<Department> getById(@PathVariable Long id) {
		return ResponseEntity.ok(departmentService.getById(id));
	}

	@PostMapping
	public ResponseEntity<Department> create(@RequestBody Department department) {
		return ResponseEntity.ok(departmentService.create(department));
	}

	@PutMapping("/{id}")
	public ResponseEntity<Department> update(@PathVariable Long id, @RequestBody Department department) {
		return ResponseEntity.ok(departmentService.update(id, department));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		departmentService.delete(id);
		return ResponseEntity.ok().build();
	}
}
