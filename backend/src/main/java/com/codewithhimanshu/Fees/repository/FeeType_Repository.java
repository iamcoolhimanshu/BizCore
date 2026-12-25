package com.codewithhimanshu.Fees.repository;

import com.codewithhimanshu.Fees.entity.FeeType_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeeType_Repository extends JpaRepository<FeeType_t, Long> {
	List<FeeType_t> findByAccountId(Long accountId);

	List<FeeType_t> findByAccountIdAndIsActiveTrue(Long accountId);

	List<FeeType_t> findByFeeCategoryAndAccountId(String feeCategory, Long accountId);
}