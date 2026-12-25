package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductInventory;
import com.codewithhimanshu.demo.Services.ProductInventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ProductInventory")
@CrossOrigin("*")
public class ProductInventoryController {

    @Autowired
    private ProductInventoryService service;

    @PostMapping("")
    public ProductInventory save(@RequestBody ProductInventory data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductInventory> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductInventory getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/variant/{variantId}")
    public List<ProductInventory> getByVariant(@PathVariable Integer variantId) {
        return service.getByVariant(variantId);
    }

    @GetMapping("/warehouse/{warehouseId}")
    public List<ProductInventory> getByWarehouse(@PathVariable Integer warehouseId) {
        return service.getByWarehouse(warehouseId);
    }

    // e.g. GET /ProductInventory/variant/3/warehouse/1
    @GetMapping("/variant/{variantId}/warehouse/{warehouseId}")
    public ResponseEntity<ProductInventory> getByVariantAndWarehouse(
            @PathVariable Integer variantId,
            @PathVariable Integer warehouseId) {
        ProductInventory inv = service.getByVariantAndWarehouse(variantId, warehouseId);
        return inv != null ? ResponseEntity.ok(inv) : ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    public ProductInventory update(@RequestBody ProductInventory data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
