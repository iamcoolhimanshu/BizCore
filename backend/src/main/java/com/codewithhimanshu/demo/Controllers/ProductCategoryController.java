package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductCategory;
import com.codewithhimanshu.demo.Services.ProductCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ProductCategory")
@CrossOrigin("*")
public class ProductCategoryController {

	@Autowired
	private ProductCategoryService service;

	@PostMapping("")
	public ProductCategory save(@RequestBody ProductCategory data) {
		return service.save(data);
	}

	@GetMapping("")
	public List<ProductCategory> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public ProductCategory getById(@PathVariable Integer id) {
		return service.getById(id);
	}

	// Level-1 root categories (no parent)
	@GetMapping("/roots")
	public List<ProductCategory> getRoots() {
		return service.getRootCategories();
	}

	// All children of a given category
	@GetMapping("/parent/{parentCategoryId}")
	public List<ProductCategory> getByParent(@PathVariable Integer parentCategoryId) {
		return service.getByParent(parentCategoryId);
	}

	// Get by level: 1=Parent, 2=Child, 3=SubChild
	@GetMapping("/level/{level}")
	public List<ProductCategory> getByLevel(@PathVariable Integer level) {
		return service.getByLevel(level);
	}

	@GetMapping("/status/{status}")
	public List<ProductCategory> getByStatus(@PathVariable String status) {
		return service.getByStatus(status);
	}

	@PutMapping("/{id}")
	public ProductCategory update(@RequestBody ProductCategory data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.deleteById(id);
	}
}