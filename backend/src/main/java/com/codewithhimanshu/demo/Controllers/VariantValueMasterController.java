package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.VariantValueMaster;
import com.codewithhimanshu.demo.Services.VariantValueMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/VariantValueMaster")
@CrossOrigin("*")
public class VariantValueMasterController {

    @Autowired
    private VariantValueMasterService service;

    @PostMapping("")
    public VariantValueMaster save(@RequestBody VariantValueMaster data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<VariantValueMaster> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public VariantValueMaster getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<VariantValueMaster> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @GetMapping("/variantType/{variantTypeId}")
    public List<VariantValueMaster> getByVariantType(@PathVariable Integer variantTypeId) {
        return service.getByVariantType(variantTypeId);
    }

    @PutMapping("/{id}")
    public VariantValueMaster update(@RequestBody VariantValueMaster data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
