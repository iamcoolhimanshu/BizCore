package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.CustomerTaxProfile_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CustomerTaxProfile_Repository extends JpaRepository<CustomerTaxProfile_t, Long> {
    Optional<CustomerTaxProfile_t> findByCustomerId(Long customerId);
}
