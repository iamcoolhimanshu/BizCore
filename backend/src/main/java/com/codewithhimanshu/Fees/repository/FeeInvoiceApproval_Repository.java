package com.codewithhimanshu.Fees.repository;

import com.codewithhimanshu.Fees.entity.FeeInvoiceApproval_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FeeInvoiceApproval_Repository extends JpaRepository<FeeInvoiceApproval_t, Long> {

	/** Most recent approval record for a given invoice */
	Optional<FeeInvoiceApproval_t> findTopByInvoiceIdOrderByCreatedAtDesc(Long invoiceId);

	/** All approval log entries for an invoice (full history) */
	List<FeeInvoiceApproval_t> findByInvoiceIdOrderByCreatedAtAsc(Long invoiceId);

	/** Invoices awaiting approval for an account */
	List<FeeInvoiceApproval_t> findByApprovalStatusAndAccountId(String approvalStatus, Long accountId);

	/** All pending approvals — superadmin view */
	List<FeeInvoiceApproval_t> findByApprovalStatus(String approvalStatus);

	List<FeeInvoiceApproval_t> findByAccountIdOrderByCreatedAtDesc(Long accountId);
}