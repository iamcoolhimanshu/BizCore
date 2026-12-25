package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.BrandCategoryMapping;
import com.codewithhimanshu.demo.Services.BrandCategoryMappingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/BrandCategoryMapping")
@CrossOrigin("*")
public class BrandCategoryMappingController {

    @Autowired
    private BrandCategoryMappingService service;

    @PostMapping("")
    public BrandCategoryMapping save(@RequestBody BrandCategoryMapping data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<BrandCategoryMapping> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public BrandCategoryMapping getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/brand/{brandId}")
    public List<BrandCategoryMapping> getByBrand(@PathVariable Integer brandId) {
        return service.getByBrand(brandId);
    }

    @GetMapping("/category/{categoryId}")
    public List<BrandCategoryMapping> getByCategory(@PathVariable Integer categoryId) {
        return service.getByCategory(categoryId);
    }

    @GetMapping("/subCategory/{subCategoryId}")
    public List<BrandCategoryMapping> getBySubCategory(@PathVariable Integer subCategoryId) {
        return service.getBySubCategory(subCategoryId);
    }

    @PutMapping("/{id}")
    public BrandCategoryMapping update(@RequestBody BrandCategoryMapping data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
