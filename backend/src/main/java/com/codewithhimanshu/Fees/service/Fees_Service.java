package com.codewithhimanshu.Fees.service;

import com.codewithhimanshu.Fees.entity.FeeInvoice_t;
import com.codewithhimanshu.Fees.entity.FeeType_t;
import com.codewithhimanshu.Fees.repository.FeeInvoice_Repository;
import com.codewithhimanshu.Fees.repository.FeeType_Repository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class Fees_Service {

	@Autowired
	private FeeType_Repository feeTypeRepo;
	@Autowired
	private FeeInvoice_Repository feeInvoiceRepo;
	@Autowired
	private AppUserServiceImpl appUserService;

	// ─── Fee Types ────────────────────────────────────────────────────────────

	public List<FeeType_t> getAllFeeTypes() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		// superadmin (accountId == null) → all data
		if (accountId == null)
			return feeTypeRepo.findAll();
		// admin (accountId=1) or any user → only their account's data
		return feeTypeRepo.findByAccountId(accountId);
	}

	public FeeType_t getFeeTypeById(Long id) {
		return feeTypeRepo.findById(id).orElse(null);
	}

	public FeeType_t saveFeeType(FeeType_t feeType) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			feeType.setAccountId(accountId);

		// Blank feeCode → null, so (feeCode, accountId) unique constraint doesn't
		// collide on multiple empty-string entries
		if (feeType.getFeeCode() != null && feeType.getFeeCode().trim().isEmpty()) {
			feeType.setFeeCode(null);
		}

		// CRITICAL FIX: Force id=null so Hibernate always does INSERT, never UPDATE.
		// Frontend accidentally sends id=1 in new-record POST body → duplicate key
		// error.
		feeType.setId(null);

		return feeTypeRepo.save(feeType);
	}

	public FeeType_t updateFeeType(Long id, FeeType_t updated) {
		FeeType_t existing = feeTypeRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Fee type not found: " + id));
		existing.setFeeName(updated.getFeeName());
		existing.setFeeCategory(updated.getFeeCategory());
		existing.setCalculationType(updated.getCalculationType());
		existing.setRate(updated.getRate());
		existing.setFrequency(updated.getFrequency());
		existing.setDescription(updated.getDescription());
		existing.setIsActive(updated.getIsActive());
		// feeCode update allowed
		if (updated.getFeeCode() != null && !updated.getFeeCode().trim().isEmpty()) {
			existing.setFeeCode(updated.getFeeCode().trim());
		} else {
			existing.setFeeCode(null);
		}
		return feeTypeRepo.save(existing);
	}

	public void deleteFeeType(Long id) {
		feeTypeRepo.deleteById(id);
	}

	// ─── Fee Invoices ─────────────────────────────────────────────────────────

	public List<FeeInvoice_t> getAllInvoices() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		// superadmin → all invoices
		if (accountId == null)
			return feeInvoiceRepo.findAll();
		// admin (accountId=1) or any user → only their account
		return feeInvoiceRepo.findByAccountIdOrderByCreatedAtDesc(accountId);
	}

	public FeeInvoice_t getInvoiceById(Long id) {
		return feeInvoiceRepo.findById(id).orElse(null);
	}

	public List<FeeInvoice_t> getInvoicesByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return feeInvoiceRepo.findByStatus(status);
		return feeInvoiceRepo.findByStatusAndAccountId(status, accountId);
	}

	public List<FeeInvoice_t> getInvoicesByEntity(Long entityId, String entityType) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return feeInvoiceRepo.findByEntityIdAndEntityType(entityId, entityType);
		return feeInvoiceRepo.findByEntityIdAndEntityTypeAndAccountId(entityId, entityType, accountId);
	}

	public FeeInvoice_t generateInvoice(FeeInvoice_t invoice) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			invoice.setAccountId(accountId);

		// Force INSERT
		invoice.setId(null);
		invoice.setStatus("PENDING");
		invoice.setInvoiceNumber(generateInvoiceNumber());
		if (invoice.getTaxAmount() == null)
			invoice.setTaxAmount(0.0);
		invoice.setTotalAmount((invoice.getAmount() != null ? invoice.getAmount() : 0.0) + invoice.getTaxAmount());
		if (invoice.getInvoiceDate() == null)
			invoice.setInvoiceDate(LocalDate.now());
		return feeInvoiceRepo.save(invoice);
	}

	public FeeInvoice_t recordPayment(Long id, Double paidAmount, String paymentMode, String remarks) {
		FeeInvoice_t invoice = feeInvoiceRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Fee invoice not found"));
		double existing = invoice.getPaidAmount() != null ? invoice.getPaidAmount() : 0.0;
		double newPaid = existing + paidAmount;
		invoice.setPaidAmount(newPaid);
		invoice.setPaymentMode(paymentMode);
		invoice.setPaymentDate(LocalDate.now());
		if (remarks != null)
			invoice.setRemarks(remarks);
		if (newPaid >= invoice.getTotalAmount()) {
			invoice.setStatus("PAID");
		} else {
			invoice.setStatus("PARTIALLY_PAID");
		}
		return feeInvoiceRepo.save(invoice);
	}

	public FeeInvoice_t cancelInvoice(Long id) {
		FeeInvoice_t invoice = feeInvoiceRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Fee invoice not found"));
		invoice.setStatus("CANCELLED");
		return feeInvoiceRepo.save(invoice);
	}

	public Double getTotalOutstanding() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Double total;
		if (accountId == null) {
			total = feeInvoiceRepo.getTotalOutstandingAll();
		} else {
			total = feeInvoiceRepo.getTotalOutstanding(accountId);
		}
		return total != null ? total : 0.0;
	}

	private String generateInvoiceNumber() {
		String ts = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMddHHmmss"));
		return "FEE-" + ts;
	}
}