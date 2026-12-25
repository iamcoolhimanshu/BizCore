package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.CustomerPriceList_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerPriceList_Repository extends JpaRepository<CustomerPriceList_t, Long> {
	List<CustomerPriceList_t> findByCustomerId(Long customerId);
	List<CustomerPriceList_t> findByCustomerNameIgnoreCase(String customerName);
	List<CustomerPriceList_t> findByPriceListId(Long priceListId);
}
