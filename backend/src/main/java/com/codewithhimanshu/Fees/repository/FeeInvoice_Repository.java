package com.codewithhimanshu.Fees.repository;

import com.codewithhimanshu.Fees.entity.FeeInvoice_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeeInvoice_Repository extends JpaRepository<FeeInvoice_t, Long> {

	// ── Account-scoped queries ────────────────────────────────────────────────
	List<FeeInvoice_t> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	List<FeeInvoice_t> findByEntityIdAndEntityTypeAndAccountId(Long entityId, String entityType, Long accountId);

	List<FeeInvoice_t> findByStatusAndAccountId(String status, Long accountId);

	List<FeeInvoice_t> findByOrgIdAndAccountId(Long orgId, Long accountId);

	List<FeeInvoice_t> findByStatus(String status);

	List<FeeInvoice_t> findByEntityIdAndEntityType(Long entityId, String entityType);

	@Query("SELECT SUM(f.totalAmount - COALESCE(f.paidAmount, 0)) FROM FeeInvoice_t f "
			+ "WHERE f.status IN ('PENDING','PARTIALLY_PAID','OVERDUE') AND f.accountId = :accountId")
	Double getTotalOutstanding(Long accountId);

	@Query("SELECT SUM(f.totalAmount - COALESCE(f.paidAmount, 0)) FROM FeeInvoice_t f "
			+ "WHERE f.status IN ('PENDING','PARTIALLY_PAID','OVERDUE')")
	Double getTotalOutstandingAll();
}