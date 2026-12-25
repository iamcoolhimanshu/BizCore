package com.codewithhimanshu.deals.repository;

import com.codewithhimanshu.deals.entity.DealQuote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DealQuoteRepository extends JpaRepository<DealQuote, Long> {
    List<DealQuote> findByDealIdOrderByCreatedAtDesc(Integer dealId);
}
