package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.CustomerMaster;
import com.codewithhimanshu.demo.Services.CustomerMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/CustomerMaster")
@CrossOrigin("*")
public class CustomerMasterController {

    @Autowired
    private CustomerMasterService service;

    @PostMapping("")
    public ResponseEntity<?> save(@RequestBody CustomerMaster data) {
        try {
            return ResponseEntity.ok(service.save(data));
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatus())
                    .body(Map.of("error", ex.getReason()));
        }
    }

    @GetMapping("")
    public List<CustomerMaster> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Integer id) {
        CustomerMaster c = service.getById(id);
        return c != null ? ResponseEntity.ok(c) : ResponseEntity.notFound().build();
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<CustomerMaster> getByEmail(@PathVariable String email) {
        CustomerMaster customer = service.getByEmail(email);
        return customer != null ? ResponseEntity.ok(customer) : ResponseEntity.notFound().build();
    }

    @GetMapping("/status/{status}")
    public List<CustomerMaster> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @GetMapping("/type/{customerType}")
    public List<CustomerMaster> getByCustomerType(@PathVariable String customerType) {
        return service.getByCustomerType(customerType);
    }

    @GetMapping("/country/{country}")
    public List<CustomerMaster> getByCountry(@PathVariable String country) {
        return service.getByCountry(country);
    }

    /** Filter customers by billing territory (geography master ID) */
    @GetMapping("/billing-territory/{territoryId}")
    public List<CustomerMaster> getByBillingTerritory(@PathVariable Long territoryId) {
        return service.getByBillingTerritory(territoryId);
    }

    /** Filter customers by billing country (geography master ID) */
    @GetMapping("/billing-country/{countryId}")
    public List<CustomerMaster> getByBillingCountry(@PathVariable Long countryId) {
        return service.getByBillingCountry(countryId);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@RequestBody CustomerMaster data, @PathVariable Integer id) {
        try {
            return ResponseEntity.ok(service.update(data, id));
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatus())
                    .body(Map.of("error", ex.getReason()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        service.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }
}