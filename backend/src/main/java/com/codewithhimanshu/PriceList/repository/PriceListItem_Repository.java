package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.PriceListItem_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PriceListItem_Repository extends JpaRepository<PriceListItem_t, Long> {
	List<PriceListItem_t> findByPriceListId(Long priceListId);

	List<PriceListItem_t> findByPriceListIdAndAccountId(Long priceListId, Long accountId);

	void deleteByPriceListId(Long priceListId);
}