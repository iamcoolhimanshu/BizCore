package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.Invoice;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Integer> {
    List<Invoice> findByAccountId(Long accountId);
    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);
    List<Invoice> findByCustomerId(Integer customerId);
    List<Invoice> findByAccountIdAndStatus(Long accountId, String status);
    List<Invoice> findByAccountIdAndCustomerId(Long accountId, Integer customerId);
}
