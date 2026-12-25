package com.codewithhimanshu.businessunit.controller;

import com.codewithhimanshu.businessunit.entity.BusinessUnit;
import com.codewithhimanshu.businessunit.service.BusinessUnitService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/BusinessUnit")
@CrossOrigin("*")
public class BusinessUnitController {

    @Autowired
    private BusinessUnitService service;

    @PostMapping("")
    public BusinessUnit save(@RequestBody BusinessUnit data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<BusinessUnit> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public BusinessUnit getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<BusinessUnit> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @GetMapping("/division/{division}")
    public List<BusinessUnit> getByDivision(@PathVariable String division) {
        return service.getByDivision(division);
    }

    @GetMapping("/region/{region}")
    public List<BusinessUnit> getByRegion(@PathVariable String region) {
        return service.getByRegion(region);
    }

    @GetMapping("/parent/{parentBu}")
    public List<BusinessUnit> getByParentBu(@PathVariable String parentBu) {
        return service.getByParentBu(parentBu);
    }

    @PutMapping("/{id}")
    public BusinessUnit update(@RequestBody BusinessUnit data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
