package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductImportError;
import com.codewithhimanshu.demo.Services.ProductImportErrorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ProductImportError")
@CrossOrigin("*")
public class ProductImportErrorController {

    @Autowired
    private ProductImportErrorService service;

    @PostMapping("")
    public ProductImportError save(@RequestBody ProductImportError data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductImportError> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductImportError getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/job/{jobId}")
    public List<ProductImportError> getByJob(@PathVariable Integer jobId) {
        return service.getByJob(jobId);
    }

    @GetMapping("/job/{jobId}/count")
    public ResponseEntity<Map<String, Long>> countByJob(@PathVariable Integer jobId) {
        Map<String, Long> res = new HashMap<>();
        res.put("errorCount", service.countByJob(jobId));
        res.put("jobId", jobId.longValue());
        return ResponseEntity.ok(res);
    }

    @PutMapping("/{id}")
    public ProductImportError update(@RequestBody ProductImportError data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
