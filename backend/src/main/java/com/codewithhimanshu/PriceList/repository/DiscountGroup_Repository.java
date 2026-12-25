package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.DiscountGroup_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DiscountGroup_Repository extends JpaRepository<DiscountGroup_t, Long> {
	List<DiscountGroup_t> findByAccountId(Long accountId);

	List<DiscountGroup_t> findByAccountIdAndIsActiveTrue(Long accountId);
}