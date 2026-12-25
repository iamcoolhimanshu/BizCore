package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.TagMasterRepository;
import com.codewithhimanshu.demo.Entity.TagMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class TagMasterService {

    @Autowired
    private TagMasterRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public TagMaster save(TagMaster data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<TagMaster> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<TagMaster> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public List<TagMaster> getByType(String tagType) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndTagType(accountId, tagType);
    }

    public List<TagMaster> getByScope(String tagScope) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndTagScope(accountId, tagScope);
    }

    public TagMaster getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public TagMaster update(TagMaster data, Integer id) {
        TagMaster old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getTagCode() != null) old.setTagCode(data.getTagCode());
        if (data.getTagName() != null) old.setTagName(data.getTagName());
        if (data.getTagType() != null) old.setTagType(data.getTagType());
        if (data.getTagScope() != null) old.setTagScope(data.getTagScope());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
