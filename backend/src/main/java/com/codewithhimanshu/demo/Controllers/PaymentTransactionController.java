package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.PaymentTransaction;
import com.codewithhimanshu.demo.Services.PaymentTransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/PaymentTransaction")
@CrossOrigin("*")
public class PaymentTransactionController {

    @Autowired
    private PaymentTransactionService service;

    @PostMapping("")
    public PaymentTransaction save(@RequestBody PaymentTransaction data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<PaymentTransaction> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public PaymentTransaction getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/subscription/{subscriptionId}")
    public List<PaymentTransaction> getBySubscription(@PathVariable Integer subscriptionId) {
        return service.getBySubscription(subscriptionId);
    }

    @GetMapping("/invoice/{invoiceId}")
    public List<PaymentTransaction> getByInvoice(@PathVariable Integer invoiceId) {
        return service.getByInvoice(invoiceId);
    }

    @GetMapping("/status/{transactionStatus}")
    public List<PaymentTransaction> getByStatus(@PathVariable String transactionStatus) {
        return service.getByStatus(transactionStatus);
    }

    @GetMapping("/gateway/{paymentGateway}")
    public List<PaymentTransaction> getByGateway(@PathVariable String paymentGateway) {
        return service.getByGateway(paymentGateway);
    }

    @PutMapping("/{id}")
    public PaymentTransaction update(@RequestBody PaymentTransaction data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
