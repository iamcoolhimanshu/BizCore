package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.PriceList_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PriceList_Repository extends JpaRepository<PriceList_t, Long> {
	List<PriceList_t> findByAccountId(Long accountId);

	Optional<PriceList_t> findByAccountIdAndIsDefaultTrue(Long accountId);
}