package com.codewithhimanshu.Fees.repository;

import com.codewithhimanshu.Fees.entity.FeeStructure_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeeStructure_Repository extends JpaRepository<FeeStructure_t, Long> {

	List<FeeStructure_t> findByAccountId(Long accountId);

	List<FeeStructure_t> findByAccountIdAndIsActiveTrue(Long accountId);

	List<FeeStructure_t> findByFeeTypeIdAndAccountId(Long feeTypeId, Long accountId);
}