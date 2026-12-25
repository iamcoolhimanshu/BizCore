package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ComplianceMasterRepository;
import com.codewithhimanshu.demo.Entity.ComplianceMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ComplianceMasterService {

    @Autowired
    private ComplianceMasterRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ComplianceMaster save(ComplianceMaster data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ComplianceMaster> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ComplianceMaster> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public ComplianceMaster getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ComplianceMaster update(ComplianceMaster data, Integer id) {
        ComplianceMaster old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getComplianceCode() != null) old.setComplianceCode(data.getComplianceCode());
        if (data.getComplianceName() != null) old.setComplianceName(data.getComplianceName());
        if (data.getDescription() != null) old.setDescription(data.getDescription());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
