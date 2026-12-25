package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.LoyaltyMaster;
import com.codewithhimanshu.demo.Services.LoyaltyMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/LoyaltyMaster")
@CrossOrigin("*")
public class LoyaltyMasterController {

    @Autowired
    private LoyaltyMasterService service;

    @PostMapping("")
    public LoyaltyMaster save(@RequestBody LoyaltyMaster data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<LoyaltyMaster> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public LoyaltyMaster getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<LoyaltyMaster> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @GetMapping("/brand/{brandId}")
    public List<LoyaltyMaster> getByBrand(@PathVariable Integer brandId) {
        return service.getByBrand(brandId);
    }

    @GetMapping("/product/{productId}")
    public List<LoyaltyMaster> getByProduct(@PathVariable Integer productId) {
        return service.getByProduct(productId);
    }

    @PutMapping("/{id}")
    public LoyaltyMaster update(@RequestBody LoyaltyMaster data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
