package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.LoyaltyMasterRepository;
import com.codewithhimanshu.demo.Entity.LoyaltyMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class LoyaltyMasterService {

    @Autowired
    private LoyaltyMasterRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public LoyaltyMaster save(LoyaltyMaster data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<LoyaltyMaster> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<LoyaltyMaster> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public List<LoyaltyMaster> getByBrand(Integer brandId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndBrandId(accountId, brandId);
    }

    public List<LoyaltyMaster> getByProduct(Integer productId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndProductId(accountId, productId);
    }

    public LoyaltyMaster getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public LoyaltyMaster update(LoyaltyMaster data, Integer id) {
        LoyaltyMaster old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getBrandId() != null) old.setBrandId(data.getBrandId());
        if (data.getProductId() != null) old.setProductId(data.getProductId());
        if (data.getPointsPerUnit() != null) old.setPointsPerUnit(data.getPointsPerUnit());
        if (data.getTier() != null) old.setTier(data.getTier());
        if (data.getMinPurchaseValue() != null) old.setMinPurchaseValue(data.getMinPurchaseValue());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
