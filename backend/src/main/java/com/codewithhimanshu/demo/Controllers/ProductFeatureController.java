package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductFeature;
import com.codewithhimanshu.demo.Services.ProductFeatureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ProductFeature")
@CrossOrigin("*")
public class ProductFeatureController {

    @Autowired
    private ProductFeatureService service;

    @PostMapping("")
    public ProductFeature save(@RequestBody ProductFeature data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductFeature> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductFeature getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/product/{productId}")
    public List<ProductFeature> getByProduct(@PathVariable Integer productId) {
        return service.getByProduct(productId);
    }

    @GetMapping("/type/{featureType}")
    public List<ProductFeature> getByFeatureType(@PathVariable String featureType) {
        return service.getByFeatureType(featureType);
    }

    @PutMapping("/{id}")
    public ProductFeature update(@RequestBody ProductFeature data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
