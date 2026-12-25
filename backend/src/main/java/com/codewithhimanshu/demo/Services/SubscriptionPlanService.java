package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.SubscriptionPlan;
import com.codewithhimanshu.demo.Repository.SubscriptionPlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SubscriptionPlanService {

    @Autowired
    private SubscriptionPlanRepository repository;

    public SubscriptionPlan save(SubscriptionPlan data) {
        return repository.save(data);
    }

    public List<SubscriptionPlan> getAll() {
        return repository.findAll();
    }

    public SubscriptionPlan getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public SubscriptionPlan update(SubscriptionPlan data, Integer id) {
        data.setId(id);
        return repository.save(data);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public List<SubscriptionPlan> getByStatus(String status) {
        return repository.findByStatus(status);
    }
}