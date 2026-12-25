package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.B2BProductConfig;
import com.codewithhimanshu.demo.Services.B2BProductConfigService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/B2BProductConfig")
@CrossOrigin("*")
public class B2BProductConfigController {

    @Autowired
    private B2BProductConfigService service;

    @PostMapping("")
    public B2BProductConfig save(@RequestBody B2BProductConfig data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<B2BProductConfig> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public B2BProductConfig getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<B2BProductConfig> getByProduct(@PathVariable Integer productId) {
        B2BProductConfig config = service.getByProduct(productId);
        return config != null ? ResponseEntity.ok(config) : ResponseEntity.notFound().build();
    }

    @GetMapping("/segment/{businessSegment}")
    public List<B2BProductConfig> getByBusinessSegment(@PathVariable String businessSegment) {
        return service.getByBusinessSegment(businessSegment);
    }

    @GetMapping("/deployment/{deploymentType}")
    public List<B2BProductConfig> getByDeploymentType(@PathVariable String deploymentType) {
        return service.getByDeploymentType(deploymentType);
    }

    @PutMapping("/{id}")
    public B2BProductConfig update(@RequestBody B2BProductConfig data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
