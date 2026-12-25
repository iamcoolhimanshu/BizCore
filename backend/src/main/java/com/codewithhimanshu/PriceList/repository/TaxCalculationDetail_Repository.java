package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.TaxCalculationDetail_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaxCalculationDetail_Repository extends JpaRepository<TaxCalculationDetail_t, Long> {
    List<TaxCalculationDetail_t> findByOrderId(Long orderId);
}
