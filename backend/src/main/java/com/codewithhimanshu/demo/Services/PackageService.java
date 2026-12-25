package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.Package_t;
import com.codewithhimanshu.demo.Repository.PackageRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PackageService {

    @Autowired private PackageRepository repo;
    @Autowired private AppUserServiceImpl appUserService;

    private Long accountId() { return appUserService.getLoggedInUserAccountId(); }

    public List<Package_t> getAll() {
        Long acc = accountId();
        if (acc == null) return repo.findAll();
        return repo.findByAccountIdOrderByCreatedAtDesc(acc);
    }

    public Package_t getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Package not found: " + id));
    }

    public Package_t create(Package_t e) {
        Long acc = accountId();
        if (acc != null) e.setAccountId(acc);
        Long userId = appUserService.getLoggedInUserId();
        e.setCreatedBy(userId);
        e.setUpdatedBy(userId);
        if (e.getStatus() == null || e.getStatus().isBlank()) e.setStatus("OPEN");
        return repo.save(e);
    }

    public Package_t update(Long id, Package_t body) {
        Package_t e = getById(id);
        e.setPackageSlipNo(body.getPackageSlipNo());
        e.setPackageDate(body.getPackageDate());
        e.setCustomerName(body.getCustomerName());
        e.setSalesOrderNo(body.getSalesOrderNo());
        e.setLengthVal(body.getLengthVal());
        e.setWidthVal(body.getWidthVal());
        e.setHeightVal(body.getHeightVal());
        e.setDimensionUnit(body.getDimensionUnit());
        e.setWeightVal(body.getWeightVal());
        e.setWeightUnit(body.getWeightUnit());
        e.setStatus(body.getStatus());
        e.setInternalNotes(body.getInternalNotes());
        e.setItemsJson(body.getItemsJson());
        e.setUpdatedBy(appUserService.getLoggedInUserId());
        return repo.save(e);
    }

    public void delete(Long id) { repo.deleteById(id); }
}
