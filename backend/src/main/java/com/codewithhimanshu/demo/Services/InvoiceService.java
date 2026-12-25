package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.InvoiceRepository;
import com.codewithhimanshu.demo.Entity.Invoice;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class InvoiceService {

    @Autowired
    private InvoiceRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public Invoice save(Invoice data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<Invoice> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public Invoice getByInvoiceNumber(String invoiceNumber) {
        return repository.findByInvoiceNumber(invoiceNumber).orElse(null);
    }

    public List<Invoice> getByCustomer(Integer customerId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndCustomerId(accountId, customerId);
    }

    public List<Invoice> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public Invoice getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public Invoice update(Invoice data, Integer id) {
        Invoice old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getCustomerId() != null)    old.setCustomerId(data.getCustomerId());
        if (data.getInvoiceNumber() != null) old.setInvoiceNumber(data.getInvoiceNumber());
        if (data.getInvoiceDate() != null)   old.setInvoiceDate(data.getInvoiceDate());
        if (data.getDueDate() != null)       old.setDueDate(data.getDueDate());
        if (data.getDescription() != null)   old.setDescription(data.getDescription());
        if (data.getTotalAmount() != null)   old.setTotalAmount(data.getTotalAmount());
        if (data.getCurrency() != null)      old.setCurrency(data.getCurrency());
        if (data.getStatus() != null)        old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
