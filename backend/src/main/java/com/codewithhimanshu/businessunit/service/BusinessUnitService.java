package com.codewithhimanshu.businessunit.service;

import com.codewithhimanshu.businessunit.entity.BusinessUnit;
import com.codewithhimanshu.businessunit.repository.BusinessUnitRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BusinessUnitService {

    @Autowired
    private BusinessUnitRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public BusinessUnit save(BusinessUnit data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<BusinessUnit> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<BusinessUnit> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public List<BusinessUnit> getByDivision(String division) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndDivision(accountId, division);
    }

    public List<BusinessUnit> getByRegion(String region) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndRegion(accountId, region);
    }

    public List<BusinessUnit> getByParentBu(String parentBu) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndParentBu(accountId, parentBu);
    }

    public BusinessUnit getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public BusinessUnit update(BusinessUnit data, Integer id) {
        BusinessUnit old = repository.findById(id).orElse(null);
        if (old == null) return data;

        // Basic Information
        if (data.getBuName() != null) old.setBuName(data.getBuName());
        if (data.getBuCode() != null) old.setBuCode(data.getBuCode());
        if (data.getParentBu() != null) old.setParentBu(data.getParentBu());
        if (data.getBuType() != null) old.setBuType(data.getBuType());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        if (data.getDescription() != null) old.setDescription(data.getDescription());

        // Organizational Information
        if (data.getDivision() != null) old.setDivision(data.getDivision());
        if (data.getDepartment() != null) old.setDepartment(data.getDepartment());
        if (data.getRegion() != null) old.setRegion(data.getRegion());
        if (data.getBranch() != null) old.setBranch(data.getBranch());
        if (data.getCostCenter() != null) old.setCostCenter(data.getCostCenter());
        if (data.getManagerName() != null) old.setManagerName(data.getManagerName());

        // Contact Information
        if (data.getEmail() != null) old.setEmail(data.getEmail());
        if (data.getPhone() != null) old.setPhone(data.getPhone());
        if (data.getWebsite() != null) old.setWebsite(data.getWebsite());

        // Address Information
        if (data.getAddressLine1() != null) old.setAddressLine1(data.getAddressLine1());
        if (data.getAddressLine2() != null) old.setAddressLine2(data.getAddressLine2());
        if (data.getCity() != null) old.setCity(data.getCity());
        if (data.getState() != null) old.setState(data.getState());
        if (data.getCountry() != null) old.setCountry(data.getCountry());
        if (data.getPostalCode() != null) old.setPostalCode(data.getPostalCode());

        // Control Fields
        if (data.getEffectiveFrom() != null) old.setEffectiveFrom(data.getEffectiveFrom());
        if (data.getEffectiveTo() != null) old.setEffectiveTo(data.getEffectiveTo());
        if (data.getCurrency() != null) old.setCurrency(data.getCurrency());
        if (data.getTimeZone() != null) old.setTimeZone(data.getTimeZone());

        // Security & Access
        if (data.getDefaultSecurityRole() != null) old.setDefaultSecurityRole(data.getDefaultSecurityRole());
        if (data.getTeamLink() != null) old.setTeamLink(data.getTeamLink());
        if (data.getAccessScope() != null) old.setAccessScope(data.getAccessScope());
        if (data.getApprovalManager() != null) old.setApprovalManager(data.getApprovalManager());

        return repository.save(old);
    }
}
