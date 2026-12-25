package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.VariantTypeMasterRepository;
import com.codewithhimanshu.demo.Entity.VariantTypeMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class VariantTypeMasterService {

    @Autowired
    private VariantTypeMasterRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public VariantTypeMaster save(VariantTypeMaster data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<VariantTypeMaster> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<VariantTypeMaster> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public VariantTypeMaster getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public VariantTypeMaster update(VariantTypeMaster data, Integer id) {
        VariantTypeMaster old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getTypeCode() != null) old.setTypeCode(data.getTypeCode());
        if (data.getTypeName() != null) old.setTypeName(data.getTypeName());
        if (data.getDescription() != null) old.setDescription(data.getDescription());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
