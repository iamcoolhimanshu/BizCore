package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.SavedFilter;
import com.codewithhimanshu.demo.Repository.SavedFilterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SavedFilterService {

    @Autowired
    private SavedFilterRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    // ── List: per-user only ───────────────────────────────────────────────────
    public List<SavedFilter> getAll(String module) {
        Long userId = appUserService.getLoggedInUserId();
        if (userId != null) {
            return repository.findByModuleAndUserId(module, userId);
        }
        // Super-admin fallback
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) {
            return repository.findByModuleAndAccountId(module, accountId);
        }
        return repository.findByModule(module);
    }

    // ── Create ────────────────────────────────────────────────────────────────
    public SavedFilter create(SavedFilter filter) {
        Long userId = appUserService.getLoggedInUserId();
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (userId != null)    filter.setUserId(userId);
        if (accountId != null) filter.setAccountId(accountId);
        filter.setModule(filter.getModule().toUpperCase());
        return repository.save(filter);
    }

    // ── Update ────────────────────────────────────────────────────────────────
    public SavedFilter update(Integer id, SavedFilter updated) {
        SavedFilter existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("SavedFilter not found: " + id));
        if (updated.getName() != null)      existing.setName(updated.getName());
        if (updated.getCriteria() != null)  existing.setCriteria(updated.getCriteria());
        if (updated.getIsDefault() != null) existing.setIsDefault(updated.getIsDefault());
        return repository.save(existing);
    }

    // ── Delete ────────────────────────────────────────────────────────────────
    public void delete(Integer id) {
        repository.deleteById(id);
    }
}