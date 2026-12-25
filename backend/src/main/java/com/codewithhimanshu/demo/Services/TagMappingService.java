package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.TagMappingRepository;
import com.codewithhimanshu.demo.Entity.TagMapping;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class TagMappingService {

    @Autowired
    private TagMappingRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public TagMapping save(TagMapping data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<TagMapping> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<TagMapping> getByEntity(String entityType, Integer entityId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndEntityTypeAndEntityId(accountId, entityType, entityId);
    }

    public List<TagMapping> getByTagId(Integer tagId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndTagId(accountId, tagId);
    }

    public TagMapping getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public TagMapping update(TagMapping data, Integer id) {
        TagMapping old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getTagId() != null) old.setTagId(data.getTagId());
        if (data.getEntityId() != null) old.setEntityId(data.getEntityId());
        if (data.getEntityType() != null) old.setEntityType(data.getEntityType());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
