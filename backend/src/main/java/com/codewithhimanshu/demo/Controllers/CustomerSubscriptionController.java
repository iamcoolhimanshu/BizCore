package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.CustomerSubscription;
import com.codewithhimanshu.demo.Services.CustomerSubscriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/CustomerSubscription")
@CrossOrigin("*")
public class CustomerSubscriptionController {

    @Autowired
    private CustomerSubscriptionService service;

    @PostMapping("")
    public CustomerSubscription save(@RequestBody CustomerSubscription data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<CustomerSubscription> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public CustomerSubscription getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/customer/{customerId}")
    public List<CustomerSubscription> getByCustomer(@PathVariable Integer customerId) {
        return service.getByCustomer(customerId);
    }

    @GetMapping("/plan/{planId}")
    public List<CustomerSubscription> getByPlan(@PathVariable Integer planId) {
        return service.getByPlan(planId);
    }

    @GetMapping("/status/{status}")
    public List<CustomerSubscription> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @GetMapping("/renewal/{renewalType}")
    public List<CustomerSubscription> getByRenewalType(@PathVariable String renewalType) {
        return service.getByRenewalType(renewalType);
    }

    @PutMapping("/{id}")
    public CustomerSubscription update(@RequestBody CustomerSubscription data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
