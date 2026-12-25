package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductVariant;
import com.codewithhimanshu.demo.Services.ProductVariantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ProductVariant")
@CrossOrigin("*")
public class ProductVariantController {

    @Autowired
    private ProductVariantService service;

    @PostMapping("")
    public ProductVariant save(@RequestBody ProductVariant data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductVariant> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductVariant getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/product/{productId}")
    public List<ProductVariant> getByProduct(@PathVariable Integer productId) {
        return service.getByProduct(productId);
    }

    @GetMapping("/sku/{sku}")
    public ResponseEntity<ProductVariant> getBySku(@PathVariable String sku) {
        ProductVariant variant = service.getBySku(sku);
        return variant != null ? ResponseEntity.ok(variant) : ResponseEntity.notFound().build();
    }

    @GetMapping("/barcode/{barcode}")
    public ResponseEntity<ProductVariant> getByBarcode(@PathVariable String barcode) {
        ProductVariant variant = service.getByBarcode(barcode);
        return variant != null ? ResponseEntity.ok(variant) : ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    public ProductVariant update(@RequestBody ProductVariant data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
