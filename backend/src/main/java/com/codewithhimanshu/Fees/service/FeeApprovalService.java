package com.codewithhimanshu.Fees.service;

import com.codewithhimanshu.Fees.entity.FeeInvoice_t;
import com.codewithhimanshu.Fees.entity.FeeInvoiceApproval_t;
import com.codewithhimanshu.Fees.repository.FeeInvoice_Repository;
import com.codewithhimanshu.Fees.repository.FeeInvoiceApproval_Repository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FeeApprovalService {

	@Autowired
	private FeeInvoiceApproval_Repository approvalRepo;
	@Autowired
	private FeeInvoice_Repository invoiceRepo;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<FeeInvoiceApproval_t> getPendingApprovals() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return approvalRepo.findByApprovalStatus("PENDING_APPROVAL");
		return approvalRepo.findByApprovalStatusAndAccountId("PENDING_APPROVAL", accountId);
	}

	public List<FeeInvoiceApproval_t> getAllApprovals() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return approvalRepo.findAll();
		return approvalRepo.findByAccountIdOrderByCreatedAtDesc(accountId);
	}

	public List<FeeInvoiceApproval_t> getApprovalHistoryForInvoice(Long invoiceId) {
		return approvalRepo.findByInvoiceIdOrderByCreatedAtAsc(invoiceId);
	}

	@Transactional
	public FeeInvoiceApproval_t submitForApproval(Long invoiceId, String submittedBy) {
		FeeInvoice_t invoice = invoiceRepo.findById(invoiceId)
				.orElseThrow(() -> new RuntimeException("Invoice not found: " + invoiceId));

		if (!"DRAFT".equals(invoice.getStatus())) {
			throw new RuntimeException(
					"Only DRAFT invoices can be submitted for approval. Current status: " + invoice.getStatus());
		}

		Long accountId = appUserService.getLoggedInUserAccountId();

		// Check if there's already a pending approval for this invoice
		approvalRepo.findTopByInvoiceIdOrderByCreatedAtDesc(invoiceId).ifPresent(existing -> {
			if ("PENDING_APPROVAL".equals(existing.getApprovalStatus())) {
				throw new RuntimeException("Invoice is already pending approval");
			}
		});

		// Determine revision number
		List<FeeInvoiceApproval_t> history = approvalRepo.findByInvoiceIdOrderByCreatedAtAsc(invoiceId);
		int revision = history.isEmpty() ? 1 : history.get(history.size() - 1).getRevision() + 1;

		FeeInvoiceApproval_t approval = new FeeInvoiceApproval_t();
		approval.setInvoiceId(invoiceId);
		approval.setInvoiceNumber(invoice.getInvoiceNumber());
		approval.setApprovalStatus("PENDING_APPROVAL");
		approval.setSubmittedBy(submittedBy != null ? submittedBy : "SYSTEM");
		approval.setSubmittedAt(LocalDateTime.now());
		approval.setRevision(revision);
		if (accountId != null)
			approval.setAccountId(accountId);

		// Move invoice to PENDING_APPROVAL status
		invoice.setStatus("PENDING_APPROVAL");
		invoiceRepo.save(invoice);

		return approvalRepo.save(approval);
	}

	@Transactional
	public FeeInvoiceApproval_t approveInvoice(Long approvalId, String actionedBy, String comments) {
		FeeInvoiceApproval_t approval = approvalRepo.findById(approvalId)
				.orElseThrow(() -> new RuntimeException("Approval record not found: " + approvalId));

		if (!"PENDING_APPROVAL".equals(approval.getApprovalStatus())) {
			throw new RuntimeException("This record is no longer pending approval");
		}

		approval.setApprovalStatus("APPROVED");
		approval.setActionedBy(actionedBy);
		approval.setActionedAt(LocalDateTime.now());
		approval.setActionTaken("APPROVE");
		approval.setComments(comments);

		// Update invoice status to PENDING (now visible & payable)
		FeeInvoice_t invoice = invoiceRepo.findById(approval.getInvoiceId())
				.orElseThrow(() -> new RuntimeException("Invoice not found"));
		invoice.setStatus("PENDING");
		invoiceRepo.save(invoice);

		return approvalRepo.save(approval);
	}

	@Transactional
	public FeeInvoiceApproval_t rejectInvoice(Long approvalId, String actionedBy, String comments) {
		if (comments == null || comments.trim().isEmpty()) {
			throw new RuntimeException("Comments are required when rejecting an invoice");
		}

		FeeInvoiceApproval_t approval = approvalRepo.findById(approvalId)
				.orElseThrow(() -> new RuntimeException("Approval record not found: " + approvalId));

		if (!"PENDING_APPROVAL".equals(approval.getApprovalStatus())) {
			throw new RuntimeException("This record is no longer pending approval");
		}

		approval.setApprovalStatus("REJECTED");
		approval.setActionedBy(actionedBy);
		approval.setActionedAt(LocalDateTime.now());
		approval.setActionTaken("REJECT");
		approval.setComments(comments);

		// Move invoice back to DRAFT so it can be corrected
		FeeInvoice_t invoice = invoiceRepo.findById(approval.getInvoiceId())
				.orElseThrow(() -> new RuntimeException("Invoice not found"));
		invoice.setStatus("DRAFT");
		invoiceRepo.save(invoice);

		return approvalRepo.save(approval);
	}

	@Transactional
	public FeeInvoiceApproval_t cancelApproval(Long approvalId, String actionedBy, String comments) {
		FeeInvoiceApproval_t approval = approvalRepo.findById(approvalId)
				.orElseThrow(() -> new RuntimeException("Approval record not found: " + approvalId));

		approval.setApprovalStatus("CANCELLED");
		approval.setActionedBy(actionedBy);
		approval.setActionedAt(LocalDateTime.now());
		approval.setActionTaken("CANCEL");
		approval.setComments(comments);

		FeeInvoice_t invoice = invoiceRepo.findById(approval.getInvoiceId()).orElse(null);
		if (invoice != null) {
			invoice.setStatus("CANCELLED");
			invoiceRepo.save(invoice);
		}

		return approvalRepo.save(approval);
	}
}