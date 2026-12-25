package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.DocumentSequence.service.DocumentSequence_Service;
import com.codewithhimanshu.deals.entity.DealInvoice;
import com.codewithhimanshu.deals.entity.DealSalesOrder;
import com.codewithhimanshu.deals.repository.DealInvoiceRepository;
import com.codewithhimanshu.deals.repository.DealSalesOrderRepository;
import com.codewithhimanshu.demo.Repository.ReturnOrderRepository;
import com.codewithhimanshu.demo.Entity.ReturnOrder;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ReturnOrderService {

	@Autowired
	private ReturnOrderRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private DocumentSequence_Service documentSequenceService;

	// ── FIX: Repos needed to inherit currency from parent SO/Invoice in flow ──
	@Autowired
	private DealInvoiceRepository dealInvoiceRepository;

	@Autowired
	private DealSalesOrderRepository dealSalesOrderRepository;

	// ══════════════════════════════════════════════════════════════════════
	// PRIVATE HELPERS
	// ══════════════════════════════════════════════════════════════════════

	/**
	 * FIX: Enrich currency on B2B Return Order creation. Priority order: 1. If
	 * currency_code already passed by caller → keep it (OVERRIDE) 2. If invoiceId
	 * present → inherit from DealInvoice 3. If salesOrderId present → inherit from
	 * DealSalesOrder 4. Fallback to system default INR
	 */
	private void enrichCurrency(ReturnOrder data) {
		boolean hasCurrency = data.getCurrency_code() != null && !data.getCurrency_code().isBlank();

		if (!hasCurrency) {
			// Try inheriting from parent Invoice
			if (data.getInvoiceId() != null) {
				DealInvoice inv = dealInvoiceRepository.findById(data.getInvoiceId()).orElse(null);
				if (inv != null && inv.getCurrencyCode() != null && !inv.getCurrencyCode().isBlank()) {
					data.setCurrency_code(inv.getCurrencyCode());
					data.setExchange_rate(inv.getExchangeRate() != null ? inv.getExchangeRate() : 1.0);
					data.setCurrency_source("INVOICE");
					hasCurrency = true;
				}
			}
			// Try inheriting from parent Sales Order
			if (!hasCurrency && data.getSalesOrderId() != null) {
				DealSalesOrder so = dealSalesOrderRepository.findById(data.getSalesOrderId()).orElse(null);
				if (so != null && so.getCurrency() != null && !so.getCurrency().isBlank()) {
					data.setCurrency_code(so.getCurrency());
					try {
						double rate = so.getExchangeRate() != null && !so.getExchangeRate().isBlank()
								? Double.parseDouble(so.getExchangeRate())
								: 1.0;
						data.setExchange_rate(rate);
					} catch (NumberFormatException ignored) {
						data.setExchange_rate(1.0);
					}
					data.setCurrency_source("SO");
					hasCurrency = true;
				}
			}
		} else {
			// Caller passed a currency — treat as override
			data.setCurrency_source("OVERRIDE");
		}

		// Final fallback
		if (!hasCurrency || data.getCurrency_code() == null || data.getCurrency_code().isBlank()) {
			data.setCurrency_code("INR");
			data.setCurrency_source("DEFAULT");
		}
		if (data.getExchange_rate() == null || data.getExchange_rate() == 0.0) {
			data.setExchange_rate(1.0);
		}

		// Compute base_amount
		if (data.getCredit_amount() != null && data.getExchange_rate() != null) {
			data.setBase_amount(data.getCredit_amount() * data.getExchange_rate());
		}
	}

	// ══════════════════════════════════════════════════════════════════════
	// CREATE
	// ══════════════════════════════════════════════════════════════════════
	public ReturnOrder save(ReturnOrder data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);

		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);

		if (data.getStatus() == null || data.getStatus().isBlank())
			data.setStatus("Draft");

		// Auto-generate sequence number only on new record creation
		if (data.getId() == null && (data.getSequenceNo() == null || data.getSequenceNo().isBlank())) {
			try {
				String seqNo = documentSequenceService.generateNext("RETURN");
				data.setSequenceNo(seqNo);
			} catch (Exception e) {
				// No RETURN sequence configured — skip silently
			}
		}

		// FIX: Enrich currency (was completely missing before)
		enrichCurrency(data);

		// FIX: Fallback grand_total computation if not supplied by client
		if (data.getGrand_total() == null) {
			double subTotal = data.getSub_total() != null ? data.getSub_total() : 0.0;
			double discount = data.getDiscount_amount() != null ? data.getDiscount_amount() : 0.0;
			double adjustment = data.getAdjustment_amount() != null ? data.getAdjustment_amount() : 0.0;
			data.setGrand_total(subTotal - discount + adjustment);
		}

		// FIX: Mark source document type
		if (data.getSourceDocument() == null || data.getSourceDocument().isBlank()) {
			boolean hasFlowRef = data.getLeadId() != null || data.getDealId() != null || data.getSalesOrderId() != null
					|| data.getInvoiceId() != null;
			data.setSourceDocument(hasFlowRef ? "DEAL_FLOW" : "STANDALONE");
		}

		return repository.save(data);
	}

	// ══════════════════════════════════════════════════════════════════════
	// READ
	// ══════════════════════════════════════════════════════════════════════
	public List<ReturnOrder> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<ReturnOrder> getByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountIdAndStatus(accountId, status);
	}

	public List<ReturnOrder> search(String q) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.searchByAccountId(accountId, q);
	}

	public ReturnOrder getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	// ══════════════════════════════════════════════════════════════════════
	// DELETE
	// ══════════════════════════════════════════════════════════════════════
	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	// ══════════════════════════════════════════════════════════════════════
	// UPDATE
	// ══════════════════════════════════════════════════════════════════════
	public ReturnOrder update(ReturnOrder data, Integer id) {
		ReturnOrder old = repository.findById(id).orElse(null);
		if (old == null)
			return data;

		if (data.getReturn_order_ref() != null)
			old.setReturn_order_ref(data.getReturn_order_ref());
		if (data.getOriginal_so_ref() != null)
			old.setOriginal_so_ref(data.getOriginal_so_ref());
		if (data.getOriginal_invoice_ref() != null)
			old.setOriginal_invoice_ref(data.getOriginal_invoice_ref());
		if (data.getPo_number() != null)
			old.setPo_number(data.getPo_number());
		if (data.getCompany_name() != null)
			old.setCompany_name(data.getCompany_name());
		if (data.getContact_name() != null)
			old.setContact_name(data.getContact_name());
		if (data.getContact_id() != null)
			old.setContact_id(data.getContact_id());
		if (data.getCompany_id() != null)
			old.setCompany_id(data.getCompany_id());
		if (data.getDeal_owner() != null)
			old.setDeal_owner(data.getDeal_owner());
		if (data.getReturn_type() != null)
			old.setReturn_type(data.getReturn_type());
		if (data.getReturn_reason() != null)
			old.setReturn_reason(data.getReturn_reason());
		if (data.getReturn_category() != null)
			old.setReturn_category(data.getReturn_category());
		if (data.getItems_json() != null)
			old.setItems_json(data.getItems_json());
		if (data.getSub_total() != null)
			old.setSub_total(data.getSub_total());
		if (data.getTax_amount() != null)
			old.setTax_amount(data.getTax_amount());
		if (data.getCredit_amount() != null)
			old.setCredit_amount(data.getCredit_amount());
		// ── Ordered Items totals (MOD-006) ──────────────────────────────────
		if (data.getDiscount_amount() != null)
			old.setDiscount_amount(data.getDiscount_amount());
		if (data.getAdjustment_amount() != null)
			old.setAdjustment_amount(data.getAdjustment_amount());
		if (data.getGrand_total() != null)
			old.setGrand_total(data.getGrand_total());
		if (data.getResolution_type() != null)
			old.setResolution_type(data.getResolution_type());
		if (data.getRefund_mode() != null)
			old.setRefund_mode(data.getRefund_mode());
		if (data.getReplacement_so_ref() != null)
			old.setReplacement_so_ref(data.getReplacement_so_ref());
		if (data.getPickup_required() != null)
			old.setPickup_required(data.getPickup_required());
		if (data.getPickup_address() != null)
			old.setPickup_address(data.getPickup_address());
		if (data.getCourier_name() != null)
			old.setCourier_name(data.getCourier_name());
		if (data.getTracking_number() != null)
			old.setTracking_number(data.getTracking_number());
		if (data.getExpected_pickup_date() != null)
			old.setExpected_pickup_date(data.getExpected_pickup_date());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getPriority() != null)
			old.setPriority(data.getPriority());
		if (data.getApproved_by() != null)
			old.setApproved_by(data.getApproved_by());
		if (data.getApproval_date() != null)
			old.setApproval_date(data.getApproval_date());
		if (data.getSla_due() != null)
			old.setSla_due(data.getSla_due());
		if (data.getRejection_reason() != null)
			old.setRejection_reason(data.getRejection_reason());
		if (data.getInternal_notes() != null)
			old.setInternal_notes(data.getInternal_notes());
		if (data.getCustomer_remarks() != null)
			old.setCustomer_remarks(data.getCustomer_remarks());
		if (data.getCredit_note_ref() != null)
			old.setCredit_note_ref(data.getCredit_note_ref());
		if (data.getCredit_note_date() != null)
			old.setCredit_note_date(data.getCredit_note_date());
		if (data.getFinance_approved() != null)
			old.setFinance_approved(data.getFinance_approved());
		if (data.getLeadId() != null)
			old.setLeadId(data.getLeadId());
		if (data.getDealId() != null)
			old.setDealId(data.getDealId());
		if (data.getSalesOrderId() != null)
			old.setSalesOrderId(data.getSalesOrderId());
		if (data.getInvoiceId() != null)
			old.setInvoiceId(data.getInvoiceId());
		if (data.getSourceDocument() != null)
			old.setSourceDocument(data.getSourceDocument());

		// ── Currency override on update ───────────────────────────────────
		if (data.getCurrency_code() != null && !data.getCurrency_code().isBlank()) {
			old.setCurrency_code(data.getCurrency_code());
			old.setCurrency_source("OVERRIDE");
		}
		if (data.getExchange_rate() != null && data.getExchange_rate() > 0)
			old.setExchange_rate(data.getExchange_rate());
		if (old.getCredit_amount() != null && old.getExchange_rate() != null)
			old.setBase_amount(old.getCredit_amount() * old.getExchange_rate());

		old.setUpdatedBy(currentUserId());

		return repository.save(old);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}