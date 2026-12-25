package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.BusinessSegmentRepository;
import com.codewithhimanshu.demo.Entity.BusinessSegment;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class BusinessSegmentService {

    @Autowired
    private BusinessSegmentRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public BusinessSegment save(BusinessSegment data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<BusinessSegment> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<BusinessSegment> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public BusinessSegment getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public BusinessSegment update(BusinessSegment data, Integer id) {
        BusinessSegment old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getSegmentCode() != null) old.setSegmentCode(data.getSegmentCode());
        if (data.getSegmentName() != null) old.setSegmentName(data.getSegmentName());
        if (data.getDescription() != null) old.setDescription(data.getDescription());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
