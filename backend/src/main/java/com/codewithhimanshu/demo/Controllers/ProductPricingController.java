package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductPricing;
import com.codewithhimanshu.demo.Services.ProductPricingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ProductPricing")
@CrossOrigin("*")
public class ProductPricingController {

    @Autowired
    private ProductPricingService service;

    @PostMapping("")
    public ProductPricing save(@RequestBody ProductPricing data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductPricing> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductPricing getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/product/{productId}")
    public List<ProductPricing> getByProduct(@PathVariable Integer productId) {
        return service.getByProduct(productId);
    }

    @GetMapping("/type/{priceType}")
    public List<ProductPricing> getByPriceType(@PathVariable String priceType) {
        return service.getByPriceType(priceType);
    }

    @GetMapping("/status/{status}")
    public List<ProductPricing> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PutMapping("/{id}")
    public ProductPricing update(@RequestBody ProductPricing data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
