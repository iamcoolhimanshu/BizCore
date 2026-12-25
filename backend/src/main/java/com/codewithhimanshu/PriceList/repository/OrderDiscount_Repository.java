package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.OrderDiscount_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface OrderDiscount_Repository extends JpaRepository<OrderDiscount_t, Long> {
    List<OrderDiscount_t> findByAccountId(Long accountId);

    List<OrderDiscount_t> findByIsActiveTrueAndValidFromLessThanEqualOrderByMinOrderValueDesc(LocalDate onDate);

    List<OrderDiscount_t> findByIsActiveTrueAndCustomerIdAndValidFromLessThanEqualOrderByMinOrderValueDesc(Long customerId, LocalDate onDate);
}
