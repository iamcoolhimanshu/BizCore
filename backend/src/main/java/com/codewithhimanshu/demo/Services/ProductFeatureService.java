package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductFeatureRepository;
import com.codewithhimanshu.demo.Entity.ProductFeature;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductFeatureService {

    @Autowired
    private ProductFeatureRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductFeature save(ProductFeature data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductFeature> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductFeature> getByProduct(Integer productId) {
        return repository.findByProductId(productId);
    }

    public List<ProductFeature> getByFeatureType(String featureType) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndFeatureType(accountId, featureType);
    }

    public ProductFeature getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductFeature update(ProductFeature data, Integer id) {
        ProductFeature old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getProductId() != null)            old.setProductId(data.getProductId());
        if (data.getFeatureName() != null)          old.setFeatureName(data.getFeatureName());
        if (data.getFeatureCode() != null)          old.setFeatureCode(data.getFeatureCode());
        if (data.getFeatureType() != null)          old.setFeatureType(data.getFeatureType());
        if (data.getAiEnabled() != null)            old.setAiEnabled(data.getAiEnabled());
        if (data.getAutomationEnabled() != null)    old.setAutomationEnabled(data.getAutomationEnabled());
        if (data.getProcurementRequired() != null)  old.setProcurementRequired(data.getProcurementRequired());
        if (data.getDescription() != null)          old.setDescription(data.getDescription());
        if (data.getStatus() != null)               old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
