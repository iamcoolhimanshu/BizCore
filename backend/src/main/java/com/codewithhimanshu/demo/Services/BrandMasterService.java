package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.BrandMasterRepository;
import com.codewithhimanshu.demo.Entity.BrandMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class BrandMasterService {

    @Autowired
    private BrandMasterRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public BrandMaster save(BrandMaster data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<BrandMaster> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<BrandMaster> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public BrandMaster getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public BrandMaster update(BrandMaster data, Integer id) {
        BrandMaster old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getBrandName() != null) old.setBrandName(data.getBrandName());
        if (data.getStatus() != null)    old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
