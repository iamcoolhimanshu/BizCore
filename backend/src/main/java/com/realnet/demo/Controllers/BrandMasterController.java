package com.realnet.demo.Controllers;

import com.realnet.demo.Entity.BrandMaster;
import com.realnet.demo.Services.BrandMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/BrandMaster")
@CrossOrigin("*")
public class BrandMasterController {

    @Autowired
    private BrandMasterService service;

    @PostMapping("")
    public BrandMaster save(@RequestBody BrandMaster data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<BrandMaster> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public BrandMaster getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<BrandMaster> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PutMapping("/{id}")
    public BrandMaster update(@RequestBody BrandMaster data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
