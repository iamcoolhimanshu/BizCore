package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.VariantTypeMaster;
import com.codewithhimanshu.demo.Services.VariantTypeMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/VariantTypeMaster")
@CrossOrigin("*")
public class VariantTypeMasterController {

    @Autowired
    private VariantTypeMasterService service;

    @PostMapping("")
    public VariantTypeMaster save(@RequestBody VariantTypeMaster data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<VariantTypeMaster> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public VariantTypeMaster getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<VariantTypeMaster> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PutMapping("/{id}")
    public VariantTypeMaster update(@RequestBody VariantTypeMaster data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
