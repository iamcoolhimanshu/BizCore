package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.PaymentTransaction;

@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Integer> {
    List<PaymentTransaction> findByAccountId(Long accountId);
    List<PaymentTransaction> findBySubscriptionId(Integer subscriptionId);
    List<PaymentTransaction> findByInvoiceId(Integer invoiceId);
    List<PaymentTransaction> findByAccountIdAndTransactionStatus(Long accountId, String transactionStatus);
    List<PaymentTransaction> findByAccountIdAndPaymentGateway(Long accountId, String paymentGateway);
}
