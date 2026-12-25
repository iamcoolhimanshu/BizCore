package com.codewithhimanshu.customer.controller;

import com.codewithhimanshu.customer.entity.TaxCategoryMaster;
import com.codewithhimanshu.customer.service.TaxCategoryMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tax-categories")
@CrossOrigin("*")
public class TaxCategoryMasterController {

    @Autowired
    private TaxCategoryMasterService service;

    @GetMapping
    public ResponseEntity<List<TaxCategoryMaster>> getByCountry(
            @RequestParam(required = false) String country) {
        return ResponseEntity.ok(service.getCategoriesForCountry(country));
    }

    @GetMapping("/all")
    public ResponseEntity<List<TaxCategoryMaster>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @PostMapping
    public ResponseEntity<TaxCategoryMaster> create(@RequestBody TaxCategoryMaster payload) {
        return ResponseEntity.ok(service.create(payload));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaxCategoryMaster> update(@PathVariable Long id, @RequestBody TaxCategoryMaster payload) {
        return ResponseEntity.ok(service.update(id, payload));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }
}
