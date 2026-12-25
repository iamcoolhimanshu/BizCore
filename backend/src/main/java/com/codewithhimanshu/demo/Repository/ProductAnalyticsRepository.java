package com.codewithhimanshu.demo.Repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductAnalytics;

@Repository
public interface ProductAnalyticsRepository extends JpaRepository<ProductAnalytics, Integer> {
    List<ProductAnalytics> findByAccountId(Long accountId);
    List<ProductAnalytics> findByProductId(Integer productId);
    List<ProductAnalytics> findByAccountIdAndProductId(Long accountId, Integer productId);
    List<ProductAnalytics> findByAccountIdAndDate(Long accountId, LocalDate date);
    List<ProductAnalytics> findByAccountIdAndDateBetween(Long accountId, LocalDate from, LocalDate to);
    List<ProductAnalytics> findByProductIdAndDateBetween(Integer productId, LocalDate from, LocalDate to);
}
