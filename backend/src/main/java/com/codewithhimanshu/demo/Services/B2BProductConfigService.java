package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.B2BProductConfigRepository;
import com.codewithhimanshu.demo.Entity.B2BProductConfig;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class B2BProductConfigService {

    @Autowired
    private B2BProductConfigRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public B2BProductConfig save(B2BProductConfig data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<B2BProductConfig> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public B2BProductConfig getByProduct(Integer productId) {
        return repository.findByProductId(productId).orElse(null);
    }

    public List<B2BProductConfig> getByBusinessSegment(String businessSegment) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndBusinessSegment(accountId, businessSegment);
    }

    public List<B2BProductConfig> getByDeploymentType(String deploymentType) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndDeploymentType(accountId, deploymentType);
    }

    public B2BProductConfig getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public B2BProductConfig update(B2BProductConfig data, Integer id) {
        B2BProductConfig old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getProductId() != null)           old.setProductId(data.getProductId());
        if (data.getBusinessSegment() != null)     old.setBusinessSegment(data.getBusinessSegment());
        if (data.getIndustryVertical() != null)    old.setIndustryVertical(data.getIndustryVertical());
        if (data.getDeploymentType() != null)      old.setDeploymentType(data.getDeploymentType());
        if (data.getTenantType() != null)          old.setTenantType(data.getTenantType());
        if (data.getSlaTier() != null)             old.setSlaTier(data.getSlaTier());
        if (data.getComplianceType() != null)      old.setComplianceType(data.getComplianceType());
        if (data.getApiAccess() != null)           old.setApiAccess(data.getApiAccess());
        if (data.getSsoEnabled() != null)          old.setSsoEnabled(data.getSsoEnabled());
        if (data.getWhiteLabelEnabled() != null)   old.setWhiteLabelEnabled(data.getWhiteLabelEnabled());
        if (data.getUserLimit() != null)           old.setUserLimit(data.getUserLimit());
        if (data.getCustomPricing() != null)       old.setCustomPricing(data.getCustomPricing());
        if (data.getProcurementRequired() != null) old.setProcurementRequired(data.getProcurementRequired());
        if (data.getStatus() != null)              old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
