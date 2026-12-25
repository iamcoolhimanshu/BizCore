package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.Package_t;
import com.codewithhimanshu.demo.Services.PackageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/inventory/packages")
public class PackageController {

    @Autowired private PackageService service;

    @GetMapping
    public List<Package_t> getAll() { return service.getAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Package_t> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PostMapping
    public ResponseEntity<Package_t> create(@RequestBody Package_t e) {
        return ResponseEntity.ok(service.create(e));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Package_t> update(@PathVariable Long id, @RequestBody Package_t e) {
        return ResponseEntity.ok(service.update(id, e));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}