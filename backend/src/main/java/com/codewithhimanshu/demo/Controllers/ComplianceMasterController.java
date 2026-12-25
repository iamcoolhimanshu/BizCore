package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ComplianceMaster;
import com.codewithhimanshu.demo.Services.ComplianceMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ComplianceMaster")
@CrossOrigin("*")
public class ComplianceMasterController {

    @Autowired
    private ComplianceMasterService service;

    @PostMapping("")
    public ComplianceMaster save(@RequestBody ComplianceMaster data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ComplianceMaster> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ComplianceMaster getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<ComplianceMaster> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PutMapping("/{id}")
    public ComplianceMaster update(@RequestBody ComplianceMaster data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
