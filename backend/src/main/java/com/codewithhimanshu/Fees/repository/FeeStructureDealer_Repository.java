package com.codewithhimanshu.Fees.repository;

import com.codewithhimanshu.Fees.entity.FeeStructureDealer_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeeStructureDealer_Repository extends JpaRepository<FeeStructureDealer_t, Long> {

	List<FeeStructureDealer_t> findByAccountId(Long accountId);

	List<FeeStructureDealer_t> findByDealerIdAndAccountId(Long dealerId, Long accountId);

	List<FeeStructureDealer_t> findByFeeStructureIdAndAccountId(Long feeStructureId, Long accountId);

	List<FeeStructureDealer_t> findByIsActiveTrueAndAccountId(Long accountId);

	@Query("SELECT d FROM FeeStructureDealer_t d " + "WHERE d.isActive = true " + "AND d.accountId = :accountId "
			+ "AND (d.effectiveFrom IS NULL OR d.effectiveFrom <= CURRENT_DATE) "
			+ "AND (d.effectiveTo IS NULL OR d.effectiveTo >= CURRENT_DATE)")
	List<FeeStructureDealer_t> findActiveInWindowByAccountId(@Param("accountId") Long accountId);

	/** Across all accounts — used by the scheduler running as superadmin */
	@Query("SELECT d FROM FeeStructureDealer_t d " + "WHERE d.isActive = true "
			+ "AND (d.effectiveFrom IS NULL OR d.effectiveFrom <= CURRENT_DATE) "
			+ "AND (d.effectiveTo IS NULL OR d.effectiveTo >= CURRENT_DATE)")
	List<FeeStructureDealer_t> findAllActiveInWindow();

	boolean existsByFeeStructureIdAndDealerIdAndAccountId(Long feeStructureId, Long dealerId, Long accountId);
}