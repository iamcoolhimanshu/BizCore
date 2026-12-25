package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.BusinessSegment;
import com.codewithhimanshu.demo.Services.BusinessSegmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/BusinessSegment")
@CrossOrigin("*")
public class BusinessSegmentController {

    @Autowired
    private BusinessSegmentService service;

    @PostMapping("")
    public BusinessSegment save(@RequestBody BusinessSegment data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<BusinessSegment> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public BusinessSegment getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<BusinessSegment> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PutMapping("/{id}")
    public BusinessSegment update(@RequestBody BusinessSegment data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
