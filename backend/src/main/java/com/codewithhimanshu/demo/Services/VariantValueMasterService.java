package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.VariantValueMasterRepository;
import com.codewithhimanshu.demo.Entity.VariantValueMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class VariantValueMasterService {

    @Autowired
    private VariantValueMasterRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public VariantValueMaster save(VariantValueMaster data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<VariantValueMaster> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<VariantValueMaster> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public List<VariantValueMaster> getByVariantType(Integer variantTypeId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndVariantTypeId(accountId, variantTypeId);
    }

    public VariantValueMaster getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public VariantValueMaster update(VariantValueMaster data, Integer id) {
        VariantValueMaster old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getVariantTypeId() != null) old.setVariantTypeId(data.getVariantTypeId());
        if (data.getValueCode() != null) old.setValueCode(data.getValueCode());
        if (data.getValueName() != null) old.setValueName(data.getValueName());
        if (data.getHexColor() != null) old.setHexColor(data.getHexColor());
        if (data.getDisplayOrder() != null) old.setDisplayOrder(data.getDisplayOrder());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
