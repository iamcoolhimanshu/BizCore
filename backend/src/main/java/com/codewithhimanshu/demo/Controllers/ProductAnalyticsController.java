package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductAnalytics;
import com.codewithhimanshu.demo.Services.ProductAnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/ProductAnalytics")
@CrossOrigin("*")
public class ProductAnalyticsController {

    @Autowired
    private ProductAnalyticsService service;

    @PostMapping("")
    public ProductAnalytics save(@RequestBody ProductAnalytics data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductAnalytics> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductAnalytics getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/product/{productId}")
    public List<ProductAnalytics> getByProduct(@PathVariable Integer productId) {
        return service.getByProduct(productId);
    }

    // e.g. GET /ProductAnalytics/product/5/range?from=2025-01-01&to=2025-03-31
    @GetMapping("/product/{productId}/range")
    public List<ProductAnalytics> getByProductAndDateRange(
            @PathVariable Integer productId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.getByProductAndDateRange(productId, from, to);
    }

    // e.g. GET /ProductAnalytics/range?from=2025-01-01&to=2025-03-31
    @GetMapping("/range")
    public List<ProductAnalytics> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.getByDateRange(from, to);
    }

    @PutMapping("/{id}")
    public ProductAnalytics update(@RequestBody ProductAnalytics data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
