package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductFamily;
import com.codewithhimanshu.demo.Services.ProductFamilyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ProductFamily")
@CrossOrigin("*")
public class ProductFamilyController {

    @Autowired
    private ProductFamilyService service;

    @PostMapping("")
    public ProductFamily save(@RequestBody ProductFamily data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductFamily> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductFamily getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<ProductFamily> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @GetMapping("/category/{categoryId}")
    public List<ProductFamily> getByCategory(@PathVariable Integer categoryId) {
        return service.getByCategory(categoryId);
    }

    @GetMapping("/brand/{brandId}")
    public List<ProductFamily> getByBrand(@PathVariable Integer brandId) {
        return service.getByBrand(brandId);
    }

    @PutMapping("/{id}")
    public ProductFamily update(@RequestBody ProductFamily data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
