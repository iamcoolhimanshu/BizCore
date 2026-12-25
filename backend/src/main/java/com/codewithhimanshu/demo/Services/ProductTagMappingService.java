package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductTagMappingRepository;
import com.codewithhimanshu.demo.Entity.ProductTagMapping;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductTagMappingService {

    @Autowired
    private ProductTagMappingRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductTagMapping save(ProductTagMapping data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductTagMapping> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductTagMapping> getByProduct(Integer productId) {
        return repository.findByProductId(productId);
    }

    public List<ProductTagMapping> getByTag(Integer tagId) {
        return repository.findByTagId(tagId);
    }

    public ProductTagMapping getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    @Transactional
    public void deleteByProductAndTag(Integer productId, Integer tagId) {
        repository.deleteByProductIdAndTagId(productId, tagId);
    }

    public ProductTagMapping update(ProductTagMapping data, Integer id) {
        ProductTagMapping old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getProductId() != null) old.setProductId(data.getProductId());
        if (data.getTagId() != null)     old.setTagId(data.getTagId());
        return repository.save(old);
    }
}
