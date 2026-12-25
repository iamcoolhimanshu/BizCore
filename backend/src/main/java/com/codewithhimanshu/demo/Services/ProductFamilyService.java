package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductFamilyRepository;
import com.codewithhimanshu.demo.Entity.ProductFamily;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductFamilyService {

    @Autowired
    private ProductFamilyRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductFamily save(ProductFamily data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductFamily> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductFamily> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public List<ProductFamily> getByCategory(Integer categoryId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndCategoryId(accountId, categoryId);
    }

    public List<ProductFamily> getByBrand(Integer brandId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndBrandId(accountId, brandId);
    }

    public ProductFamily getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductFamily update(ProductFamily data, Integer id) {
        ProductFamily old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getFamilyCode() != null) old.setFamilyCode(data.getFamilyCode());
        if (data.getFamilyName() != null) old.setFamilyName(data.getFamilyName());
        if (data.getCategoryId() != null) old.setCategoryId(data.getCategoryId());
        if (data.getSubCategoryId() != null) old.setSubCategoryId(data.getSubCategoryId());
        if (data.getBrandId() != null) old.setBrandId(data.getBrandId());
        if (data.getDescription() != null) old.setDescription(data.getDescription());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
