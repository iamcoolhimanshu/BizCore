package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductRelationshipRepository;
import com.codewithhimanshu.demo.Entity.ProductRelationship;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductRelationshipService {

    @Autowired
    private ProductRelationshipRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductRelationship save(ProductRelationship data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductRelationship> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductRelationship> getByParentProduct(Integer parentProductId) {
        return repository.findByParentProductId(parentProductId);
    }

    public List<ProductRelationship> getByChildProduct(Integer childProductId) {
        return repository.findByChildProductId(childProductId);
    }

    public List<ProductRelationship> getByRelationshipType(String relationshipType) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndRelationshipType(accountId, relationshipType);
    }

    public ProductRelationship getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductRelationship update(ProductRelationship data, Integer id) {
        ProductRelationship old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getParentProductId() != null)   old.setParentProductId(data.getParentProductId());
        if (data.getChildProductId() != null)    old.setChildProductId(data.getChildProductId());
        if (data.getRelationshipType() != null)  old.setRelationshipType(data.getRelationshipType());
        if (data.getDependencyRequired() != null) old.setDependencyRequired(data.getDependencyRequired());
        if (data.getDisplayOrder() != null)      old.setDisplayOrder(data.getDisplayOrder());
        return repository.save(old);
    }
}
