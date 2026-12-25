package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductRelationship;
import com.codewithhimanshu.demo.Services.ProductRelationshipService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ProductRelationship")
@CrossOrigin("*")
public class ProductRelationshipController {

    @Autowired
    private ProductRelationshipService service;

    @PostMapping("")
    public ProductRelationship save(@RequestBody ProductRelationship data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductRelationship> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductRelationship getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/parent/{parentProductId}")
    public List<ProductRelationship> getByParentProduct(@PathVariable Integer parentProductId) {
        return service.getByParentProduct(parentProductId);
    }

    @GetMapping("/child/{childProductId}")
    public List<ProductRelationship> getByChildProduct(@PathVariable Integer childProductId) {
        return service.getByChildProduct(childProductId);
    }

    @GetMapping("/type/{relationshipType}")
    public List<ProductRelationship> getByRelationshipType(@PathVariable String relationshipType) {
        return service.getByRelationshipType(relationshipType);
    }

    @PutMapping("/{id}")
    public ProductRelationship update(@RequestBody ProductRelationship data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
