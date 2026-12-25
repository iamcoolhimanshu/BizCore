package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.BrandCategoryMappingRepository;
import com.codewithhimanshu.demo.Entity.BrandCategoryMapping;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class BrandCategoryMappingService {

    @Autowired
    private BrandCategoryMappingRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public BrandCategoryMapping save(BrandCategoryMapping data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<BrandCategoryMapping> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<BrandCategoryMapping> getByBrand(Integer brandId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndBrandId(accountId, brandId);
    }

    public List<BrandCategoryMapping> getByCategory(Integer categoryId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndCategoryId(accountId, categoryId);
    }

    public List<BrandCategoryMapping> getBySubCategory(Integer subCategoryId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndSubCategoryId(accountId, subCategoryId);
    }

    public BrandCategoryMapping getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public BrandCategoryMapping update(BrandCategoryMapping data, Integer id) {
        BrandCategoryMapping old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getBrandId() != null) old.setBrandId(data.getBrandId());
        if (data.getCategoryId() != null) old.setCategoryId(data.getCategoryId());
        if (data.getSubCategoryId() != null) old.setSubCategoryId(data.getSubCategoryId());
        if (data.getMappingType() != null) old.setMappingType(data.getMappingType());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
