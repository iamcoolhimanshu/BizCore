package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductCategoryRepository;
import com.codewithhimanshu.demo.Entity.ProductCategory;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductCategoryService {

    @Autowired
    private ProductCategoryRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductCategory save(ProductCategory data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);

        // Auto-derive categoryType and level based on parentCategoryId
        if (data.getParentCategoryId() == null) {
            data.setCategoryType("Parent");
            data.setCategoryLevel(1);
        } else {
            // Check parent's level to determine this category's level
            ProductCategory parent = repository.findById(data.getParentCategoryId()).orElse(null);
            if (parent != null) {
                int parentLevel = parent.getCategoryLevel() != null ? parent.getCategoryLevel() : 1;
                data.setCategoryLevel(parentLevel + 1);
                if (parentLevel == 1) {
                    data.setCategoryType("Child");
                } else {
                    data.setCategoryType("SubChild");
                }
            }
        }

        return repository.save(data);
    }

    public List<ProductCategory> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    // Level-1 (Parent) categories only
    public List<ProductCategory> getRootCategories() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null
            ? repository.findByParentCategoryIdIsNull()
            : repository.findByAccountIdAndParentCategoryIdIsNull(accountId);
    }

    // Children of a given category
    public List<ProductCategory> getByParent(Integer parentCategoryId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndParentCategoryId(accountId, parentCategoryId);
    }

    public List<ProductCategory> getByLevel(Integer level) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndCategoryLevel(accountId, level);
    }

    public List<ProductCategory> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public ProductCategory getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductCategory update(ProductCategory data, Integer id) {
        ProductCategory old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getParentCategoryId() != null) old.setParentCategoryId(data.getParentCategoryId());
        if (data.getCategoryName()     != null) old.setCategoryName(data.getCategoryName());
        if (data.getCategoryLevel()    != null) old.setCategoryLevel(data.getCategoryLevel());
        if (data.getCategoryType()     != null) old.setCategoryType(data.getCategoryType());
        if (data.getStatus()           != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}