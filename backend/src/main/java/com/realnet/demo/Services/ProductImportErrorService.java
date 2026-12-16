package com.realnet.demo.Services;

import com.realnet.demo.Repository.ProductImportErrorRepository;
import com.realnet.demo.Entity.ProductImportError;
import com.realnet.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductImportErrorService {

    @Autowired
    private ProductImportErrorRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductImportError save(ProductImportError data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductImportError> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductImportError> getByJob(Integer jobId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndJobId(accountId, jobId);
    }

    public long countByJob(Integer jobId) {
        return repository.countByJobId(jobId);
    }

    public ProductImportError getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductImportError update(ProductImportError data, Integer id) {
        ProductImportError old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getJobId() != null)        old.setJobId(data.getJobId());
        if (data.getRowNumber() != null)    old.setRowNumber(data.getRowNumber());
        if (data.getErrorMessage() != null) old.setErrorMessage(data.getErrorMessage());
        return repository.save(old);
    }
}
