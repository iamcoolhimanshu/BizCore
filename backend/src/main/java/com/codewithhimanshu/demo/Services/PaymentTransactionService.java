package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.PaymentTransactionRepository;
import com.codewithhimanshu.demo.Entity.PaymentTransaction;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PaymentTransactionService {

    @Autowired
    private PaymentTransactionRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public PaymentTransaction save(PaymentTransaction data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<PaymentTransaction> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<PaymentTransaction> getBySubscription(Integer subscriptionId) {
        return repository.findBySubscriptionId(subscriptionId);
    }

    public List<PaymentTransaction> getByInvoice(Integer invoiceId) {
        return repository.findByInvoiceId(invoiceId);
    }

    public List<PaymentTransaction> getByStatus(String transactionStatus) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndTransactionStatus(accountId, transactionStatus);
    }

    public List<PaymentTransaction> getByGateway(String paymentGateway) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndPaymentGateway(accountId, paymentGateway);
    }

    public PaymentTransaction getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public PaymentTransaction update(PaymentTransaction data, Integer id) {
        PaymentTransaction old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getSubscriptionId() != null)    old.setSubscriptionId(data.getSubscriptionId());
        if (data.getTransactionDate() != null)   old.setTransactionDate(data.getTransactionDate());
        if (data.getAmount() != null)            old.setAmount(data.getAmount());
        if (data.getCurrency() != null)          old.setCurrency(data.getCurrency());
        if (data.getPaymentGateway() != null)    old.setPaymentGateway(data.getPaymentGateway());
        if (data.getTransactionStatus() != null) old.setTransactionStatus(data.getTransactionStatus());
        if (data.getInvoiceId() != null)         old.setInvoiceId(data.getInvoiceId());
        return repository.save(old);
    }
}
