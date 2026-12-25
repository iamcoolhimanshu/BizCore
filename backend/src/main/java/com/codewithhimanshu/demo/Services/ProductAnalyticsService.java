package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductAnalyticsRepository;
import com.codewithhimanshu.demo.Entity.ProductAnalytics;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.time.LocalDate;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductAnalyticsService {

    @Autowired
    private ProductAnalyticsRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductAnalytics save(ProductAnalytics data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductAnalytics> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductAnalytics> getByProduct(Integer productId) {
        return repository.findByProductId(productId);
    }

    public List<ProductAnalytics> getByProductAndDateRange(Integer productId, LocalDate from, LocalDate to) {
        return repository.findByProductIdAndDateBetween(productId, from, to);
    }

    public List<ProductAnalytics> getByDateRange(LocalDate from, LocalDate to) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndDateBetween(accountId, from, to);
    }

    public ProductAnalytics getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductAnalytics update(ProductAnalytics data, Integer id) {
        ProductAnalytics old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getProductId() != null)       old.setProductId(data.getProductId());
        if (data.getDate() != null)            old.setDate(data.getDate());
        if (data.getRevenue() != null)         old.setRevenue(data.getRevenue());
        if (data.getActiveUsers() != null)     old.setActiveUsers(data.getActiveUsers());
        if (data.getNewSignups() != null)      old.setNewSignups(data.getNewSignups());
        if (data.getChurnRate() != null)       old.setChurnRate(data.getChurnRate());
        if (data.getEngagementScore() != null) old.setEngagementScore(data.getEngagementScore());
        if (data.getConversionRate() != null)  old.setConversionRate(data.getConversionRate());
        return repository.save(old);
    }
}
