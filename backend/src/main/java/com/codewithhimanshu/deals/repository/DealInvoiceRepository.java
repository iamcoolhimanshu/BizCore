package com.codewithhimanshu.deals.repository;

import com.codewithhimanshu.deals.entity.DealInvoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DealInvoiceRepository extends JpaRepository<DealInvoice, Long> {
    List<DealInvoice> findByDealIdOrderByCreatedAtDesc(Integer dealId);
}
