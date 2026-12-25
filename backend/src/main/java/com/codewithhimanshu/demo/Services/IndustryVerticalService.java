package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.IndustryVerticalRepository;
import com.codewithhimanshu.demo.Entity.IndustryVertical;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class IndustryVerticalService {

    @Autowired
    private IndustryVerticalRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public IndustryVertical save(IndustryVertical data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<IndustryVertical> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<IndustryVertical> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public List<IndustryVertical> getBySegment(Integer businessSegmentId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndBusinessSegmentId(accountId, businessSegmentId);
    }

    public IndustryVertical getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public IndustryVertical update(IndustryVertical data, Integer id) {
        IndustryVertical old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getVerticalCode() != null) old.setVerticalCode(data.getVerticalCode());
        if (data.getVerticalName() != null) old.setVerticalName(data.getVerticalName());
        if (data.getBusinessSegmentId() != null) old.setBusinessSegmentId(data.getBusinessSegmentId());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
