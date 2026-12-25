package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.SubscriptionPlan;
import com.codewithhimanshu.demo.Services.SubscriptionPlanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/SubscriptionPlan")
@CrossOrigin("*")
public class SubscriptionPlanController {

    @Autowired
    private SubscriptionPlanService service;

    @PostMapping("")
    public SubscriptionPlan save(@RequestBody SubscriptionPlan data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<SubscriptionPlan> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public SubscriptionPlan getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<SubscriptionPlan> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PutMapping("/{id}")
    public SubscriptionPlan update(@RequestBody SubscriptionPlan data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}