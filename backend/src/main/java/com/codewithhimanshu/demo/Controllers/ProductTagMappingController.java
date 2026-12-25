package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductTagMapping;
import com.codewithhimanshu.demo.Services.ProductTagMappingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ProductTagMapping")
@CrossOrigin("*")
public class ProductTagMappingController {

    @Autowired
    private ProductTagMappingService service;

    @PostMapping("")
    public ProductTagMapping save(@RequestBody ProductTagMapping data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductTagMapping> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductTagMapping getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/product/{productId}")
    public List<ProductTagMapping> getByProduct(@PathVariable Integer productId) {
        return service.getByProduct(productId);
    }

    @GetMapping("/tag/{tagId}")
    public List<ProductTagMapping> getByTag(@PathVariable Integer tagId) {
        return service.getByTag(tagId);
    }

    @PutMapping("/{id}")
    public ProductTagMapping update(@RequestBody ProductTagMapping data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }

    @DeleteMapping("/product/{productId}/tag/{tagId}")
    public ResponseEntity<Map<String, String>> deleteByProductAndTag(
            @PathVariable Integer productId,
            @PathVariable Integer tagId) {
        service.deleteByProductAndTag(productId, tagId);
        Map<String, String> res = new HashMap<>();
        res.put("message", "Tag mapping removed successfully");
        return ResponseEntity.ok(res);
    }
}
