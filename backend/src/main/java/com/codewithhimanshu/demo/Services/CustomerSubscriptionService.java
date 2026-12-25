package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.CustomerSubscriptionRepository;
import com.codewithhimanshu.demo.Entity.CustomerSubscription;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CustomerSubscriptionService {

    @Autowired
    private CustomerSubscriptionRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public CustomerSubscription save(CustomerSubscription data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<CustomerSubscription> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<CustomerSubscription> getByCustomer(Integer customerId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndCustomerId(accountId, customerId);
    }

    public List<CustomerSubscription> getByPlan(Integer planId) {
        return repository.findByPlanId(planId);
    }

    public List<CustomerSubscription> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public List<CustomerSubscription> getByRenewalType(String renewalType) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndRenewalType(accountId, renewalType);
    }

    public CustomerSubscription getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public CustomerSubscription update(CustomerSubscription data, Integer id) {
        CustomerSubscription old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getCustomerId() != null)   old.setCustomerId(data.getCustomerId());
        if (data.getPlanId() != null)       old.setPlanId(data.getPlanId());
        if (data.getStartDate() != null)    old.setStartDate(data.getStartDate());
        if (data.getEndDate() != null)      old.setEndDate(data.getEndDate());
        if (data.getStatus() != null)       old.setStatus(data.getStatus());
        if (data.getRenewalType() != null)  old.setRenewalType(data.getRenewalType());
        if (data.getAmount() != null)       old.setAmount(data.getAmount());
        if (data.getCurrency() != null)     old.setCurrency(data.getCurrency());
        return repository.save(old);
    }
}
