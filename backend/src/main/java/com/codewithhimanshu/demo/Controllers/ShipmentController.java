package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.Shipment_t;
import com.codewithhimanshu.demo.Services.ShipmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/inventory/shipments/legacy")
public class ShipmentController {

    @Autowired private ShipmentService service;

    @GetMapping
    public List<Shipment_t> getAll() { return service.getAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Shipment_t> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PostMapping
    public ResponseEntity<Shipment_t> create(@RequestBody Shipment_t e) {
        return ResponseEntity.ok(service.create(e));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Shipment_t> update(@PathVariable Long id, @RequestBody Shipment_t e) {
        return ResponseEntity.ok(service.update(id, e));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}