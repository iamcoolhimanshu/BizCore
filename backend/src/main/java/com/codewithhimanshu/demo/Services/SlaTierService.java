package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.SlaTierRepository;
import com.codewithhimanshu.demo.Entity.SlaTier;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class SlaTierService {

    @Autowired
    private SlaTierRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public SlaTier save(SlaTier data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        if (data.getResponseTimeHrs() == null && data.getResponseTime() != null) {
            data.setResponseTimeHrs(data.getResponseTime());
        }
        if (data.getResolutionTimeHrs() == null && data.getResolutionTime() != null) {
            data.setResolutionTimeHrs(data.getResolutionTime());
        }
        if (data.getTierCode() != null && !data.getTierCode().trim().isEmpty()) {
            String code = data.getTierCode().trim();
            data.setTierCode(code);
            boolean exists = (accountId != null)
                ? repository.existsByAccountIdAndTierCodeIgnoreCase(accountId, code)
                : repository.existsByTierCodeIgnoreCase(code);
            if (exists) {
                throw new RuntimeException("SLA Tier Code '" + code + "' already exists. Please choose a unique Tier Code.");
            }
        }
        return repository.save(data);
    }

    public List<SlaTier> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<SlaTier> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public SlaTier getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public SlaTier update(SlaTier data, Integer id) {
        SlaTier old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getTierCode() != null && !data.getTierCode().trim().isEmpty()) {
            String code = data.getTierCode().trim();
            Optional<SlaTier> dup = (old.getAccountId() != null)
                ? repository.findByAccountIdAndTierCodeIgnoreCase(old.getAccountId(), code)
                : repository.findByTierCodeIgnoreCase(code);
            if (dup.isPresent() && !dup.get().getId().equals(id)) {
                throw new RuntimeException("SLA Tier Code '" + code + "' already exists. Please choose a unique Tier Code.");
            }
            old.setTierCode(code);
        }
        if (data.getTierName() != null) old.setTierName(data.getTierName());
        Integer resp = data.getResponseTimeHrs() != null ? data.getResponseTimeHrs() : data.getResponseTime();
        if (resp != null) old.setResponseTimeHrs(resp);
        Integer resol = data.getResolutionTimeHrs() != null ? data.getResolutionTimeHrs() : data.getResolutionTime();
        if (resol != null) old.setResolutionTimeHrs(resol);
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
