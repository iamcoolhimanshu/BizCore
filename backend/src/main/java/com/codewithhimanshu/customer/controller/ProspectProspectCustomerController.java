package com.codewithhimanshu.customer.controller;

import com.codewithhimanshu.customer.entity.ProspectCustomer;
import com.codewithhimanshu.customer.service.ProspectCustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/customer")
@CrossOrigin("*")
public class ProspectProspectCustomerController {

    @Autowired
    private ProspectCustomerService service;

    /** GET /customer/getAll */
    @GetMapping("/getAll")
    public List<ProspectCustomer> getAll() {
        return service.getAll();
    }

    /** GET /customer/get/{id} */
    @GetMapping("/get/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    /** GET /customer/byStatus/{status} */
    @GetMapping("/byStatus/{status}")
    public List<ProspectCustomer> byStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    /** POST /customer/add */
    @PostMapping("/add")
    public ResponseEntity<?> create(@RequestBody ProspectCustomer c) {
        return ResponseEntity.ok(service.create(c));
    }

    /** PUT /customer/update/{id} */
    @PutMapping("/update/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody ProspectCustomer c) {
        return ResponseEntity.ok(service.update(id, c));
    }

    /** DELETE /customer/delete/{id} */
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(java.util.Collections.singletonMap("message", "Customer deleted successfully"));
    }
}