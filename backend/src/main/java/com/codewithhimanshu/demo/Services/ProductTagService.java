package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductTagRepository;
import com.codewithhimanshu.demo.Entity.ProductTag;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductTagService {

    @Autowired
    private ProductTagRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductTag save(ProductTag data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductTag> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductTag> getByTagType(String tagType) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndTagType(accountId, tagType);
    }

    public ProductTag getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductTag update(ProductTag data, Integer id) {
        ProductTag old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getTagName() != null) old.setTagName(data.getTagName());
        if (data.getTagType() != null) old.setTagType(data.getTagType());
        return repository.save(old);
    }
}
