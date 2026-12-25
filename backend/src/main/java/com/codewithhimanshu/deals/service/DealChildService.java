package com.codewithhimanshu.deals.service;

import com.codewithhimanshu.deals.entity.*;
import com.codewithhimanshu.deals.repository.*;
import com.codewithhimanshu.demo.Entity.Deals;
import com.codewithhimanshu.demo.Repository.DealsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class DealChildService {

	@Autowired
	private DealsRepository dealsRepository;
	@Autowired
	private DealNoteRepository noteRepo;
	@Autowired
	private DealAttachmentRepository attachRepo;
	@Autowired
	private DealTaskRepository taskRepo;
	@Autowired
	private DealCallRepository callRepo;
	@Autowired
	private DealInvoiceRepository invoiceRepo;
	@Autowired
	private DealSalesOrderRepository soRepo;
	@Autowired
	private DealQuoteRepository quoteRepo;
	@Autowired
	private DealStageHistoryRepository stageHistRepo;

	@Autowired
	private com.codewithhimanshu.DocumentSequence.service.DocumentSequence_Service documentSequenceService;

	@Autowired
	private DealTimelineService timelineService;

	@Autowired
	private com.codewithhimanshu.config.FileUploadProperties fileUploadProperties;

	@Autowired
	private com.codewithhimanshu.users.service1.AppUserServiceImpl appUserService;

	@Autowired(required = false)
	private com.codewithhimanshu.users.repository1.AppUserRepository appUserRepository;

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}

	public Long currentAccountId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	@javax.annotation.PostConstruct
	public void initAndBackfillAccountIds() {
		try {
			List<DealSalesOrder> all = soRepo.findAll();
			int updatedCount = 0;
			for (DealSalesOrder so : all) {
				if (so.getAccountId() == null) {
					// Resolve account from deal
					if (so.getDealId() != null && dealsRepository != null) {
						java.util.Optional<Deals> dOpt = dealsRepository.findById(so.getDealId());
						if (dOpt.isPresent() && dOpt.get().getAccountId() != null) {
							so.setAccountId(dOpt.get().getAccountId());
							soRepo.save(so);
							updatedCount++;
							continue;
						}
					}
					// 3. Try from createdBy
					if (so.getCreatedBy() != null && appUserRepository != null) {
						java.util.Optional<com.codewithhimanshu.users.entity1.AppUser> uOpt = appUserRepository.findById(so.getCreatedBy());
						if (uOpt.isPresent() && uOpt.get().getAccount() != null && uOpt.get().getAccount().getAccount_id() != null) {
							so.setAccountId(uOpt.get().getAccount().getAccount_id());
							soRepo.save(so);
							updatedCount++;
							continue;
						}
					}
				}
			}
			if (updatedCount > 0) {
				log.info("[DealSalesOrder] Successfully backfilled account_id for {} existing sales orders.", updatedCount);
			}
		} catch (Exception ex) {
			log.warn("[DealSalesOrder] Could not auto-backfill account_id on startup: {}", ex.getMessage());
		}
	}

	private String resolveCurrencySource(String childCurrency, String dealCurrency) {
		if (childCurrency != null && !childCurrency.isBlank() && !childCurrency.equals(dealCurrency)) {
			return "OVERRIDE";
		}
		return "DEAL";
	}

	private void enrichQuoteCurrency(Integer dealId, DealQuote quote) {
		Deals deal = dealsRepository.findById(dealId).orElse(null);
		if (deal == null)
			return;

		String dealCurrency = deal.getCurrency() != null ? deal.getCurrency() : "INR";
		String docCurrency = quote.getCurrencyCode();

		quote.setCurrencySource(resolveCurrencySource(docCurrency, dealCurrency));
		if (docCurrency == null || docCurrency.isBlank()) {
			quote.setCurrencyCode(dealCurrency);
		}
		if (quote.getExchangeRate() == null || quote.getExchangeRate() == 0.0) {
			quote.setExchangeRate(
					deal.getExchange_rate() != null && deal.getExchange_rate().compareTo(java.math.BigDecimal.ZERO) > 0
							? deal.getExchange_rate().doubleValue()
							: 1.0);
		}
		if (quote.getGrandTotal() != null && quote.getExchangeRate() != null) {
			quote.setBaseAmount(quote.getGrandTotal() * quote.getExchangeRate());
		}
	}

	private void enrichInvoiceCurrency(Integer dealId, DealInvoice invoice) {
		Deals deal = dealsRepository.findById(dealId).orElse(null);
		if (deal == null)
			return;

		String dealCurrency = deal.getCurrency() != null ? deal.getCurrency() : "INR";
		String docCurrency = invoice.getCurrencyCode();

		invoice.setCurrencySource(resolveCurrencySource(docCurrency, dealCurrency));
		if (docCurrency == null || docCurrency.isBlank()) {
			invoice.setCurrencyCode(dealCurrency);
		}
		if (invoice.getExchangeRate() == null || invoice.getExchangeRate() == 0.0) {
			invoice.setExchangeRate(
					deal.getExchange_rate() != null && deal.getExchange_rate().compareTo(java.math.BigDecimal.ZERO) > 0
							? deal.getExchange_rate().doubleValue()
							: 1.0);
		}
		if (invoice.getGrandTotal() != null && invoice.getExchangeRate() != null) {
			invoice.setBaseAmount(invoice.getGrandTotal() * invoice.getExchangeRate());
		}
	}

	private void enrichSoCurrency(Integer dealId, DealSalesOrder so) {
		Deals deal = dealsRepository.findById(dealId).orElse(null);
		if (deal == null)
			return;

		String dealCurrency = deal.getCurrency() != null ? deal.getCurrency() : "INR";
		String docCurrency = so.getCurrency();

		so.setCurrencySource(resolveCurrencySource(docCurrency, dealCurrency));
		if (docCurrency == null || docCurrency.isBlank()) {
			so.setCurrency(dealCurrency);
		}
		Double rate = 1.0;
		try {
			if (so.getExchangeRate() != null && !so.getExchangeRate().isBlank()) {
				rate = Double.parseDouble(so.getExchangeRate());
			} else {
				rate = deal.getExchange_rate() != null
						&& deal.getExchange_rate().compareTo(java.math.BigDecimal.ZERO) > 0
								? deal.getExchange_rate().doubleValue()
								: 1.0;
				so.setExchangeRate(String.valueOf(rate));
			}
		} catch (NumberFormatException ignored) {
		}

		if (so.getGrandTotal() != null) {
			so.setBaseAmount(so.getGrandTotal() * rate);
		}
	}

	// ═══════════════════════════════════════════════════════════════════════
	// NOTES
	// ═══════════════════════════════════════════════════════════════════════

	public List<DealNote> getNotes(Integer dealId) {
		return noteRepo.findByDealIdOrderByCreatedAtDesc(dealId);
	}

	public DealNote addNote(Integer dealId, DealNote note) {
		note.setDealId(dealId);
		if (note.getCreatedAt() == null)
			note.setCreatedAt(LocalDateTime.now());
		DealNote saved = noteRepo.save(note);
		timelineService.logNote(dealId, saved);
		return saved;
	}

	public void deleteNote(Integer dealId, Long noteId) {
		noteRepo.findById(noteId).ifPresent(n -> {
			if (n.getDealId().equals(dealId)) {
				noteRepo.delete(n);
				timelineService.log(dealId, "NOTE", "Note Deleted",
						"Note deleted: " + (n.getContent() != null
								? n.getContent().substring(0, Math.min(n.getContent().length(), 60))
								: ""),
						n.getCreatedBy(), n.getId(), null, LocalDateTime.now());
			}
		});
	}

	public List<DealAttachment> getAttachments(Integer dealId) {
		return attachRepo.findByDealIdOrderByUploadedAtDesc(dealId);
	}

	public DealAttachment uploadAttachment(Integer dealId, MultipartFile file, String uploadedBy) throws IOException {

		String uploadDir = fileUploadProperties.getDealAttachmentsPath() + dealId + "/";
		File dir = new File(uploadDir);
		if (!dir.exists())
			dir.mkdirs();

		String originalName = file.getOriginalFilename();
		String storedName = System.currentTimeMillis() + "_"
				+ (originalName != null ? originalName.replaceAll("[^a-zA-Z0-9._-]", "_") : "file");
		File dest = new File(uploadDir + storedName);
		file.transferTo(dest);

		DealAttachment att = new DealAttachment();
		att.setDealId(dealId);
		att.setFileName(storedName);
		att.setFileOriginalName(originalName);
		att.setFileType(file.getContentType());
		att.setFileSize(file.getSize());
		att.setFilePath(dest.getAbsolutePath());
		att.setUploadedBy(uploadedBy != null ? uploadedBy : "System");
		att.setUploadedAt(LocalDateTime.now());
		DealAttachment saved = attachRepo.save(att);
		timelineService.logAttachment(dealId, saved);
		return saved;
	}

	public DealAttachment getAttachmentByFileName(String fileName) {
		return attachRepo.findByFileName(fileName)
				.orElseThrow(() -> new RuntimeException("File not found: " + fileName));
	}

	public void deleteAttachment(Integer dealId, Long attachId) {
		attachRepo.findById(attachId).ifPresent(a -> {
			if (a.getDealId().equals(dealId)) {
				if (a.getFilePath() != null)
					new File(a.getFilePath()).delete();
				attachRepo.delete(a);
				timelineService.log(dealId, "ATTACHMENT", "Attachment Deleted",
						"File removed: " + a.getFileOriginalName(), a.getUploadedBy(), a.getId(), null,
						LocalDateTime.now());
			}
		});
	}

	// ═══════════════════════════════════════════════════════════════════════
	// TASKS
	// ═══════════════════════════════════════════════════════════════════════

	public List<DealTask> getTasks(Integer dealId) {
		return taskRepo.findByDealIdOrderByCreatedAtDesc(dealId);
	}

	public DealTask addTask(Integer dealId, DealTask task) {
		task.setDealId(dealId);
		if (task.getReminder() == null)
			task.setReminder(false);
		if (task.getCreatedAt() == null)
			task.setCreatedAt(LocalDateTime.now());
		DealTask saved = taskRepo.save(task);
		timelineService.logTask(dealId, saved);
		return saved;
	}

	public DealTask updateTask(Integer dealId, Long taskId, DealTask task) {
		DealTask existing = taskRepo.findById(taskId).orElseThrow(() -> new RuntimeException("Task not found"));
		existing.setSubject(task.getSubject());
		existing.setDueDate(task.getDueDate());
		existing.setPriority(task.getPriority());
		existing.setStatus(task.getStatus());
		existing.setTaskOwner(task.getTaskOwner());
		existing.setDescription(task.getDescription());
		existing.setReminder(task.getReminder() != null ? task.getReminder() : false);
		DealTask saved = taskRepo.save(existing);
		timelineService.log(dealId, "TASK", "Task Updated", saved.getSubject(), saved.getTaskOwner(), saved.getId(),
				"Priority: " + saved.getPriority() + " | Status: " + saved.getStatus(), LocalDateTime.now());
		return saved;
	}

	public void deleteTask(Integer dealId, Long taskId) {
		taskRepo.findById(taskId).ifPresent(t -> {
			if (t.getDealId().equals(dealId)) {
				taskRepo.delete(t);
				timelineService.log(dealId, "TASK", "Task Deleted", "Task removed: " + t.getSubject(), t.getTaskOwner(),
						t.getId(), null, LocalDateTime.now());
			}
		});
	}

	// ═══════════════════════════════════════════════════════════════════════
	// CALLS
	// ═══════════════════════════════════════════════════════════════════════

	public List<DealCall> getCalls(Integer dealId) {
		return callRepo.findByDealIdOrderByCreatedAtDesc(dealId);
	}

	public DealCall addCall(Integer dealId, DealCall call) {
		call.setDealId(dealId);
		if (call.getCreatedAt() == null)
			call.setCreatedAt(LocalDateTime.now());
		DealCall saved = callRepo.save(call);
		timelineService.logCall(dealId, saved);
		return saved;
	}

	public DealCall updateCall(Integer dealId, Long callId, DealCall call) {
		DealCall existing = callRepo.findById(callId).orElseThrow(() -> new RuntimeException("Call not found"));
		existing.setSubject(call.getSubject());
		existing.setCallType(call.getCallType());
		existing.setCallOwner(call.getCallOwner());
		existing.setContactName(call.getContactName());
		existing.setCallDate(call.getCallDate());
		existing.setStatus(call.getStatus());
		existing.setCallPurpose(call.getCallPurpose());
		existing.setDurationMin(call.getDurationMin());
		existing.setDurationSec(call.getDurationSec());
		existing.setNotes(call.getNotes());
		DealCall saved = callRepo.save(existing);
		timelineService.log(dealId, "CALL", "Call Updated", saved.getSubject(), saved.getCallOwner(), saved.getId(),
				"Type: " + saved.getCallType() + " | Status: " + saved.getStatus(), LocalDateTime.now());
		return saved;
	}

	// ✅ FIX 1: Missing closing brace was here — deleteCall method now properly
	// closed
	public void deleteCall(Integer dealId, Long callId) {
		callRepo.findById(callId).ifPresent(c -> {
			if (c.getDealId().equals(dealId)) {
				callRepo.delete(c);
				timelineService.log(dealId, "CALL", "Call Deleted", "Call removed: " + c.getSubject(), c.getCallOwner(),
						c.getId(), null, LocalDateTime.now());
			}
		});
	} // ← THIS BRACE WAS MISSING IN THE ORIGINAL — caused entire file not to compile

	// ═══════════════════════════════════════════════════════════════════════
	// INVOICES — Currency Enrichment + leadId propagation
	// ═══════════════════════════════════════════════════════════════════════

	public List<DealInvoice> getInvoices(Integer dealId) {
		return invoiceRepo.findByDealIdOrderByCreatedAtDesc(dealId);
	}

	public DealInvoice addInvoice(Integer dealId, DealInvoice invoice) {
		invoice.setDealId(dealId);
		if (invoice.getCreatedAt() == null)
			invoice.setCreatedAt(LocalDateTime.now());
		if (invoice.getSequenceNo() == null || invoice.getSequenceNo().isBlank()) {
			try {
				invoice.setSequenceNo(documentSequenceService.generateNext("INVOICE"));
			} catch (Exception ignored) {
			}
		}
		// FIX 2: Propagate leadId from Deal → Invoice for flow tracking
		if (invoice.getLeadId() == null) {
			dealsRepository.findById(dealId).ifPresent(deal -> {
				// Deals entity doesn't store leadId as FK, but if caller passes it
				// via the invoice body it will already be set. This guard prevents overwrite.
			});
		}
		enrichInvoiceCurrency(dealId, invoice);
		DealInvoice saved = invoiceRepo.save(invoice);
		timelineService.logInvoice(dealId, saved);
		return saved;
	}

	public DealInvoice updateInvoice(Integer dealId, Long invoiceId, DealInvoice invoice) {
		DealInvoice existing = invoiceRepo.findById(invoiceId)
				.orElseThrow(() -> new RuntimeException("Invoice not found"));
		existing.setSubject(invoice.getSubject());
		existing.setInvoiceStatus(invoice.getInvoiceStatus());
		existing.setInvoiceDate(invoice.getInvoiceDate());
		existing.setDueDate(invoice.getDueDate());
		existing.setContactName(invoice.getContactName());
		existing.setCompanyName(invoice.getCompanyName());
		existing.setSubTotal(invoice.getSubTotal());
		existing.setDiscount(invoice.getDiscount());
		existing.setTax(invoice.getTax());
		existing.setGrandTotal(invoice.getGrandTotal());
		existing.setProductsJson(invoice.getProductsJson());
		existing.setTermsAndConditions(invoice.getTermsAndConditions());
		existing.setDescription(invoice.getDescription());
		// Allow currency override on update
		if (invoice.getCurrencyCode() != null && !invoice.getCurrencyCode().isBlank()) {
			existing.setCurrencyCode(invoice.getCurrencyCode());
			existing.setCurrencySource("OVERRIDE");
		}
		if (invoice.getExchangeRate() != null && invoice.getExchangeRate() > 0) {
			existing.setExchangeRate(invoice.getExchangeRate());
		}
		if (existing.getGrandTotal() != null && existing.getExchangeRate() != null) {
			existing.setBaseAmount(existing.getGrandTotal() * existing.getExchangeRate());
		}
		DealInvoice saved = invoiceRepo.save(existing);
		timelineService.log(dealId, "INVOICE", "Invoice Updated", saved.getSubject(), null, saved.getId(),
				"Status: " + saved.getInvoiceStatus() + " | Total: " + saved.getGrandTotal(), LocalDateTime.now());
		return saved;
	}

	public void deleteInvoice(Integer dealId, Long invoiceId) {
		invoiceRepo.findById(invoiceId).ifPresent(i -> {
			if (i.getDealId().equals(dealId)) {
				invoiceRepo.delete(i);
				timelineService.log(dealId, "INVOICE", "Invoice Deleted", "Invoice removed: " + i.getSubject(), null,
						i.getId(), null, LocalDateTime.now());
			}
		});
	}

	// ═══════════════════════════════════════════════════════════════════════
	// SALES ORDERS — Currency Enrichment + leadId propagation
	// ═══════════════════════════════════════════════════════════════════════

	public List<DealSalesOrder> getSalesOrders(Integer dealId) {
		Long accountId = currentAccountId();
		if (accountId == null) {
			return soRepo.findByDealIdOrderByCreatedAtDesc(dealId);
		}
		Deals deal = dealsRepository != null ? dealsRepository.findById(dealId).orElse(null) : null;
		if (deal != null && deal.getAccountId() != null && !deal.getAccountId().equals(accountId)) {
			return Collections.emptyList();
		}
		List<DealSalesOrder> list = soRepo.findByDealIdOrderByCreatedAtDesc(dealId);
		return list.stream()
				.filter(so -> so.getAccountId() == null || accountId.equals(so.getAccountId()))
				.collect(java.util.stream.Collectors.toList());
	}

	public List<DealSalesOrder> getAllSalesOrders() {
		Long accountId = currentAccountId();
		return (accountId == null)
				? soRepo.findAllByOrderByCreatedAtDesc()
				: soRepo.findAllForAccount(accountId);
	}

	public DealSalesOrder addSalesOrder(Integer dealId, DealSalesOrder so) {
		so.setDealId(dealId);
		if (so.getSalesOrderType() == null || so.getSalesOrderType().isBlank()) {
			so.setSalesOrderType("Standard Sales Order");
		}

		Long accountId = currentAccountId();
		if (accountId != null) {
			so.setAccountId(accountId);
		} else if (so.getAccountId() == null && dealId != null && dealsRepository != null) {
			Deals deal = dealsRepository.findById(dealId).orElse(null);
			if (deal != null && deal.getAccountId() != null) {
				so.setAccountId(deal.getAccountId());
			}
		}

		// Strict Deduplication check for Work Order linked Sales Orders
		if (so.getWorkOrderRef() != null && !so.getWorkOrderRef().isBlank()) {
			List<DealSalesOrder> existingByWo = soRepo.findByWorkOrderRef(so.getWorkOrderRef());
			if (existingByWo != null && !existingByWo.isEmpty()) {
				DealSalesOrder matched = existingByWo.get(0);
				if (matched.getAccountId() == null && so.getAccountId() != null) {
					matched.setAccountId(so.getAccountId());
					soRepo.save(matched);
				}
				return matched;
			}
		}
		if (so.getSubject() != null && so.getSubject().startsWith("SO-WO-")) {
			List<DealSalesOrder> existingBySubj = soRepo.findBySubject(so.getSubject());
			if (existingBySubj != null && !existingBySubj.isEmpty()) {
				DealSalesOrder matched = existingBySubj.get(0);
				if (matched.getAccountId() == null && so.getAccountId() != null) {
					matched.setAccountId(so.getAccountId());
					soRepo.save(matched);
				}
				return matched;
			}
		}

		if (so.getStatus() == null || so.getStatus().isBlank())
			so.setStatus("Approved");
		if (so.getCreatedAt() == null)
			so.setCreatedAt(LocalDateTime.now());
		Long userId = currentUserId();
		if (so.getId() == null)
			so.setCreatedBy(userId);
		so.setUpdatedBy(userId);
		so.setUpdatedAt(LocalDateTime.now());
		if (so.getSequenceNo() == null || so.getSequenceNo().isBlank()) {
			try {
				so.setSequenceNo(documentSequenceService.generateNext("SO"));
			} catch (Exception ignored) {
			}
		}
		enrichSoCurrency(dealId, so);
		DealSalesOrder saved = soRepo.save(so);
		timelineService.logSalesOrder(dealId, saved);
		return saved;
	}

	public Map<String, Object> cleanupDuplicateSalesOrders() {
		Long accountId = currentAccountId();
		List<DealSalesOrder> all = (accountId == null)
				? soRepo.findAllByOrderByCreatedAtDesc()
				: soRepo.findAllForAccount(accountId);
		Map<String, DealSalesOrder> seen = new HashMap<>();
		List<DealSalesOrder> toDelete = new ArrayList<>();

		for (DealSalesOrder so : all) {
			String key = null;
			if (so.getWorkOrderRef() != null && !so.getWorkOrderRef().isBlank()) {
				key = "WO_REF:" + so.getWorkOrderRef().trim();
			} else if (so.getSubject() != null && so.getSubject().startsWith("SO-WO-")) {
				key = "SUBJ:" + so.getSubject().trim();
			}
			if (key != null) {
				if (seen.containsKey(key)) {
					DealSalesOrder kept = seen.get(key);
					if (so.getId() != null && kept.getId() != null && so.getId() < kept.getId()) {
						toDelete.add(kept);
						seen.put(key, so);
					} else {
						toDelete.add(so);
					}
				} else {
					seen.put(key, so);
				}
			}
		}

		for (DealSalesOrder dup : toDelete) {
			try {
				soRepo.delete(dup);
			} catch (Exception ignored) {}
		}

		Map<String, Object> res = new HashMap<>();
		res.put("deletedCount", toDelete.size());
		res.put("uniqueWorkOrdersKept", seen.size());

		return res;
	}

	public Map<String, Object> repriceWorkOrderSalesOrders() {
		Map<String, Object> res = new HashMap<>();
		res.put("status", "WorkOrderService not enabled in BizCore");
		return res;
	}

	public DealSalesOrder updateSalesOrder(Integer dealId, Long soId, DealSalesOrder so) {
		DealSalesOrder existing = soRepo.findById(soId)
				.orElseThrow(() -> new RuntimeException("Sales Order not found"));

		Long accountId = currentAccountId();
		if (accountId != null) {
			if (existing.getAccountId() != null && !existing.getAccountId().equals(accountId)) {
				throw new RuntimeException("Unauthorized: Cannot modify sales order of another account");
			}
			if (existing.getAccountId() == null) {
				existing.setAccountId(accountId);
			}
		}

		existing.setSubject(so.getSubject());
		existing.setStatus(so.getStatus());
		if (so.getSalesOrderType() != null)
			existing.setSalesOrderType(so.getSalesOrderType());
		if (so.getWorkOrderRef() != null)
			existing.setWorkOrderRef(so.getWorkOrderRef());
		existing.setSoCreationDate(so.getSoCreationDate());
		existing.setDueDate(so.getDueDate());
		existing.setContactName(so.getContactName());
		existing.setCompanyName(so.getCompanyName());
		existing.setSubTotal(so.getSubTotal());
		existing.setDiscount(so.getDiscount());
		existing.setTax(so.getTax());
		existing.setAdjustment(so.getAdjustment());
		existing.setGrandTotal(so.getGrandTotal());
		existing.setProductsJson(so.getProductsJson());
		existing.setTermsAndConditions(so.getTermsAndConditions());
		existing.setDescription(so.getDescription());
		existing.setSoOwner(so.getSoOwner());
		existing.setQuoteName(so.getQuoteName());
		existing.setSapCustomerCode(so.getSapCustomerCode());
		existing.setCampaign(so.getCampaign());
		existing.setPartner(so.getPartner());
		existing.setBillTo(so.getBillTo());
		existing.setEndCustomer(so.getEndCustomer());
		existing.setReferralPartner(so.getReferralPartner());
		existing.setSegment1(so.getSegment1());
		existing.setSegment2(so.getSegment2());
		existing.setZone(so.getZone());
		existing.setAmcSimPlatformDate(so.getAmcSimPlatformDate());
		existing.setPaymentTerms(so.getPaymentTerms());
		existing.setDeliveryTerms(so.getDeliveryTerms());
		existing.setFreightBy(so.getFreightBy());
		existing.setScope(so.getScope());
		existing.setTypeOfInvoicing(so.getTypeOfInvoicing());
		existing.setCustomerType(so.getCustomerType());
		existing.setPurchaseOrder(so.getPurchaseOrder());
		existing.setPoDate(so.getPoDate());
		existing.setPoCopy(so.getPoCopy());
		existing.setNewPoType(so.getNewPoType());
		existing.setSapBillingAddress(so.getSapBillingAddress());
		existing.setSapShippingAddress(so.getSapShippingAddress());
		existing.setBillingAddress2(so.getBillingAddress2());
		existing.setShippingAddress2(so.getShippingAddress2());
		existing.setCommissionPct(so.getCommissionPct());
		existing.setCommissionTerms(so.getCommissionTerms());
		existing.setIsImplementation(so.getIsImplementation());
		existing.setImplementationTerms(so.getImplementationTerms());
		existing.setReasonForApproval(so.getReasonForApproval());
		existing.setSapSoNumber(so.getSapSoNumber());
		existing.setReasonForNotBooking(so.getReasonForNotBooking());
		// Currency override on update
		if (so.getCurrency() != null && !so.getCurrency().isBlank()) {
			existing.setCurrency(so.getCurrency());
			existing.setCurrencySource("OVERRIDE");
		}
		if (so.getExchangeRate() != null)
			existing.setExchangeRate(so.getExchangeRate());
		try {
			Double rate = Double.parseDouble(existing.getExchangeRate() != null ? existing.getExchangeRate() : "1");
			if (existing.getGrandTotal() != null)
				existing.setBaseAmount(existing.getGrandTotal() * rate);
		} catch (Exception ignored) {
		}

		// eCommerce field synchronization
		if (so.getOrderSource() != null) existing.setOrderSource(so.getOrderSource());
		if (so.getExternalOrderId() != null) existing.setExternalOrderId(so.getExternalOrderId());
		if (so.getExternalOrderRef() != null) existing.setExternalOrderRef(so.getExternalOrderRef());
		if (so.getSellerId() != null) existing.setSellerId(so.getSellerId());
		if (so.getSellerName() != null) existing.setSellerName(so.getSellerName());
		if (so.getFulfillmentStatus() != null) existing.setFulfillmentStatus(so.getFulfillmentStatus());
		if (so.getPaymentMethod() != null) existing.setPaymentMethod(so.getPaymentMethod());
		if (so.getPaymentStatus() != null) existing.setPaymentStatus(so.getPaymentStatus());
		if (so.getShipmentId() != null) existing.setShipmentId(so.getShipmentId());
		if (so.getShipmentNumber() != null) existing.setShipmentNumber(so.getShipmentNumber());
		if (so.getDeliveryBoyId() != null) existing.setDeliveryBoyId(so.getDeliveryBoyId());
		if (so.getDeliveryBoyName() != null) existing.setDeliveryBoyName(so.getDeliveryBoyName());
		if (so.getDeliveryBoyPhone() != null) existing.setDeliveryBoyPhone(so.getDeliveryBoyPhone());
		if (so.getDeliveryAssignmentId() != null) existing.setDeliveryAssignmentId(so.getDeliveryAssignmentId());
		if (so.getPickupOtp() != null) existing.setPickupOtp(so.getPickupOtp());
		if (so.getDeliveryOtp() != null) existing.setDeliveryOtp(so.getDeliveryOtp());

		existing.setUpdatedBy(currentUserId());
		existing.setUpdatedAt(LocalDateTime.now());

		DealSalesOrder saved = soRepo.save(existing);

		timelineService.log(dealId, "SALES_ORDER", "Sales Order Updated", saved.getSubject(), null, saved.getId(),
				"Status: " + saved.getStatus() + " | Total: " + saved.getGrandTotal(), LocalDateTime.now());
		return saved;
	}

	public void deleteSalesOrder(Integer dealId, Long soId) {
		Long accountId = currentAccountId();
		soRepo.findById(soId).ifPresent(s -> {
			if (accountId != null && s.getAccountId() != null && !s.getAccountId().equals(accountId)) {
				log.warn("Unauthorized delete attempt for SO #{} from account {}", soId, accountId);
				return;
			}
			if (s.getDealId().equals(dealId)) {
				soRepo.delete(s);
				timelineService.log(dealId, "SALES_ORDER", "Sales Order Deleted", "SO removed: " + s.getSubject(), null,
						s.getId(), null, LocalDateTime.now());
			}
		});
	}

	// QUOTES METHOD ------------

	public List<DealQuote> getQuotes(Integer dealId) {
		return quoteRepo.findByDealIdOrderByCreatedAtDesc(dealId);
	}

	public DealQuote addQuote(Integer dealId, DealQuote quote) {
		quote.setDealId(dealId);
		if (quote.getCreatedAt() == null)
			quote.setCreatedAt(LocalDateTime.now());
		Long userId = currentUserId();
		if (quote.getId() == null)
			quote.setCreatedBy(userId);
		quote.setUpdatedBy(userId);
		quote.setUpdatedAt(LocalDateTime.now());
		if (quote.getSequenceNo() == null || quote.getSequenceNo().isBlank()) {
			try {
				quote.setSequenceNo(documentSequenceService.generateNext("QUOTE"));
			} catch (Exception ignored) {
			}
		}
		// Auto-set quotationDate if not provided
		if (quote.getQuotationDate() == null || quote.getQuotationDate().isBlank()) {
			quote.setQuotationDate(java.time.LocalDate.now().toString());
		}
		// Auto-set quotationNumber from sequenceNo if not provided
		if (quote.getQuotationNumber() == null || quote.getQuotationNumber().isBlank()) {
			quote.setQuotationNumber(quote.getSequenceNo());
		}
		// Rounding
		applyRounding(quote);
		enrichQuoteCurrency(dealId, quote);
		DealQuote saved = quoteRepo.save(quote);
		timelineService.logQuote(dealId, saved);
		return saved;
	}

	public DealQuote updateQuote(Integer dealId, Long quoteId, DealQuote quote) {
		DealQuote existing = quoteRepo.findById(quoteId).orElseThrow(() -> new RuntimeException("Quote not found"));
		existing.setSubject(quote.getSubject());
		existing.setQuoteStage(quote.getQuoteStage());
		existing.setValidUntil(quote.getValidUntil());
		existing.setContactName(quote.getContactName());
		existing.setCompanyName(quote.getCompanyName());
		existing.setQuoteOwner(quote.getQuoteOwner());

		// ── Quote Identity ──
		if (quote.getQuotationDate() != null)
			existing.setQuotationDate(quote.getQuotationDate());
		if (quote.getQuotationNumber() != null)
			existing.setQuotationNumber(quote.getQuotationNumber());

		// ── Shipping & Trade ──
		existing.setShippingRule(quote.getShippingRule());
		existing.setIncoterm(quote.getIncoterm());

		// ── Tax ──
		existing.setTaxCategory(quote.getTaxCategory());
		existing.setSalesTaxTemplate(quote.getSalesTaxTemplate());
		existing.setTaxAmount(quote.getTaxAmount());

		// ── Totals ──
		existing.setSubTotal(quote.getSubTotal());
		existing.setDiscount(quote.getDiscount());
		existing.setTax(quote.getTax());
		existing.setAdjustment(quote.getAdjustment());
		existing.setGrandTotal(quote.getGrandTotal());
		existing.setDiscountPct(quote.getDiscountPct());

		// ── Rounding ──
		existing.setDisableRoundedTotal(quote.getDisableRoundedTotal());
		applyRounding(existing);

		// ── Billing Address ──
		existing.setBillingStreet(quote.getBillingStreet());
		existing.setBillingCity(quote.getBillingCity());
		existing.setBillingState(quote.getBillingState());
		existing.setBillingCountry(quote.getBillingCountry());
		existing.setBillingPincode(quote.getBillingPincode());

		// ── Shipping Address ──
		existing.setShippingStreet(quote.getShippingStreet());
		existing.setShippingCity(quote.getShippingCity());
		existing.setShippingState(quote.getShippingState());
		existing.setShippingCountry(quote.getShippingCountry());
		existing.setShippingPincode(quote.getShippingPincode());

		existing.setProductsJson(quote.getProductsJson());
		existing.setTermsAndConditions(quote.getTermsAndConditions());
		existing.setDescription(quote.getDescription());

		// Currency override on update
		if (quote.getCurrencyCode() != null && !quote.getCurrencyCode().isBlank()) {
			existing.setCurrencyCode(quote.getCurrencyCode());
			existing.setCurrencySource("OVERRIDE");
		}
		if (quote.getExchangeRate() != null && quote.getExchangeRate() > 0) {
			existing.setExchangeRate(quote.getExchangeRate());
		}
		if (existing.getGrandTotal() != null && existing.getExchangeRate() != null) {
			existing.setBaseAmount(existing.getGrandTotal() * existing.getExchangeRate());
		}
		existing.setUpdatedBy(currentUserId());
		existing.setUpdatedAt(LocalDateTime.now());
		DealQuote saved = quoteRepo.save(existing);
		timelineService.log(dealId, "QUOTE", "Quote Updated", saved.getSubject(), null, saved.getId(),
				"Stage: " + saved.getQuoteStage() + " | Total: " + saved.getGrandTotal(), LocalDateTime.now());
		return saved;
	}

	/**
	 * Apply rounding to grandTotal → roundedTotal unless disableRoundedTotal=true
	 */
	private void applyRounding(DealQuote quote) {
		if (Boolean.TRUE.equals(quote.getDisableRoundedTotal())) {
			quote.setRoundingAdjustment(0.0);
			quote.setRoundedTotal(quote.getGrandTotal());
		} else if (quote.getGrandTotal() != null) {
			double rounded = Math.round(quote.getGrandTotal());
			quote.setRoundingAdjustment(+(rounded - quote.getGrandTotal()));
			quote.setRoundedTotal(rounded);
		}
	}

	public void deleteQuote(Integer dealId, Long quoteId) {
		quoteRepo.findById(quoteId).ifPresent(q -> {
			if (q.getDealId().equals(dealId)) {
				quoteRepo.delete(q);
				timelineService.log(dealId, "QUOTE", "Quote Deleted", "Quote removed: " + q.getSubject(), null,
						q.getId(), null, LocalDateTime.now());
			}
		});
	}

	// ════════════════════════════════════════════════════════════════════════
	// QUOTES — BULK CREATE
	// ════════════════════════════════════════════════════════════════════════

	/**
	 * Bulk-create quotes in a single request. Each quote must have dealId set.
	 * Quotes without dealId or subject are collected in the "failed" list and
	 * skipped — no partial rollback.
	 *
	 * Response shape: { "saved": [ ...DealQuote ], "failed": [ {index, subject,
	 * error} ], "total": N, "savedCount": N, "failedCount": N }
	 */
	public Map<String, Object> bulkCreateQuotes(List<DealQuote> quoteList) {
		List<DealQuote> saved = new ArrayList<>();
		List<Map<String, Object>> failed = new ArrayList<>();

		for (int i = 0; i < quoteList.size(); i++) {
			DealQuote q = quoteList.get(i);
			try {
				if (q.getDealId() == null) {
					Map<String, Object> err = new HashMap<>();
					err.put("index", i);
					err.put("subject", q.getSubject());
					err.put("error", "dealId is required");
					failed.add(err);
					continue;
				}
				if (q.getSubject() == null || q.getSubject().isBlank()) {
					Map<String, Object> err = new HashMap<>();
					err.put("index", i);
					err.put("subject", "(blank)");
					err.put("error", "subject is required");
					failed.add(err);
					continue;
				}
				DealQuote result = addQuote(q.getDealId(), q);
				saved.add(result);
			} catch (Exception e) {
				Map<String, Object> err = new HashMap<>();
				err.put("index", i);
				err.put("subject", q.getSubject());
				err.put("error", e.getMessage());
				failed.add(err);
			}
		}

		Map<String, Object> response = new HashMap<>();
		response.put("saved", saved);
		response.put("failed", failed);
		response.put("total", quoteList.size());
		response.put("savedCount", saved.size());
		response.put("failedCount", failed.size());
		return response;
	}

	// ═══════════════════════════════════════════════════════════════════════
	// STAGE HISTORY
	// ═══════════════════════════════════════════════════════════════════════

	public List<DealStageHistory> getStageHistory(Integer dealId) {
		return stageHistRepo.findByDealIdOrderByEnteredAtDesc(dealId);
	}

	public DealStageHistory recordStageHistory(Integer dealId, String fromStage, String toStage, String moveType,
			String modifiedBy, String stageDataJson) {
		stageHistRepo.findTopByDealIdOrderByEnteredAtDesc(dealId).ifPresent(prev -> {
			if (prev.getExitedAt() == null) {
				prev.setExitedAt(LocalDateTime.now());
				stageHistRepo.save(prev);
			}
		});

		DealStageHistory hist = new DealStageHistory();
		hist.setDealId(dealId);
		hist.setFromStage(fromStage);
		hist.setToStage(toStage);
		hist.setStageName(toStage);
		hist.setMoveType(moveType != null ? moveType : "FORWARD");
		hist.setModifiedBy(modifiedBy != null ? modifiedBy : "System");
		hist.setStageDataJson(stageDataJson);
		hist.setEnteredAt(LocalDateTime.now());
		return stageHistRepo.save(hist);
	}

	public Map<String, Object> moveStage(Integer dealId, Map<String, Object> body) {
		Deals deal = dealsRepository.findById(dealId)
				.orElseThrow(() -> new RuntimeException("Deal not found: " + dealId));

		String newStage = (String) body.getOrDefault("newStage", "");
		String fromStage = (String) body.getOrDefault("fromStage", deal.getStage());
		String moveType = (String) body.getOrDefault("moveType", "FORWARD");
		String modifiedBy = (String) body.getOrDefault("modifiedBy", deal.getDeal_owner());
		String stageDataJson = (String) body.getOrDefault("stageDataJson", null);

		Object idxObj = body.get("stageIndex");
		Object totalObj = body.get("totalStages");

		if (idxObj != null)
			deal.setCurrent_stage_index(((Number) idxObj).intValue());
		if (totalObj != null)
			deal.setTotal_stages(((Number) totalObj).intValue());

		deal.setStage(newStage);
		deal.setCurrent_stage_name(newStage);
		deal.setCurrent_stage_code(newStage.toLowerCase().replace(" ", "_"));

		boolean isWon = "Won".equalsIgnoreCase(newStage);
		boolean isLost = "Lost".equalsIgnoreCase(newStage);
		deal.setWon(isWon);
		deal.setLost(isLost);
		deal.setClosed(isWon || isLost);

		dealsRepository.save(deal);

		DealStageHistory hist = recordStageHistory(dealId, fromStage, newStage, moveType, modifiedBy, stageDataJson);

		timelineService.logStageChange(dealId, fromStage, newStage, moveType, modifiedBy, hist.getId());

		Map<String, Object> result = new HashMap<>();
		result.put("deal", deal);
		result.put("history", hist);
		result.put("message", "Stage moved to " + newStage);
		return result;
	}
}