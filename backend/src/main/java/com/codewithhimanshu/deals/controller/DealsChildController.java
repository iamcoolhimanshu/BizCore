package com.codewithhimanshu.deals.controller;

import com.codewithhimanshu.deals.entity.*;
import com.codewithhimanshu.deals.repository.DealStageHistoryRepository;
import com.codewithhimanshu.deals.service.DealChildService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController

@RequestMapping({"/deals", "/api/deals"})
@CrossOrigin("*")
public class DealsChildController {

	@Autowired
	private DealChildService service;
	@Autowired
	private DealStageHistoryRepository stageHistRepo;

	@GetMapping("/{dealId}/notes")
	public List<DealNote> getNotes(@PathVariable Integer dealId) {
		return service.getNotes(dealId);
	}

	@PostMapping("/{dealId}/notes")
	public DealNote addNote(@PathVariable Integer dealId, @RequestBody DealNote note) {
		return service.addNote(dealId, note);
	}

	@DeleteMapping("/{dealId}/notes/{noteId}")
	public ResponseEntity<Void> deleteNote(@PathVariable Integer dealId, @PathVariable Long noteId) {
		service.deleteNote(dealId, noteId);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/{dealId}/attachments")
	public List<DealAttachment> getAttachments(@PathVariable Integer dealId) {
		return service.getAttachments(dealId);
	}

	@PostMapping("/{dealId}/attachments")
	public DealAttachment uploadAttachment(@PathVariable Integer dealId, @RequestParam("file") MultipartFile file,
			@RequestParam(value = "uploadedBy", required = false, defaultValue = "System") String uploadedBy)
			throws IOException {
		return service.uploadAttachment(dealId, file, uploadedBy);
	}

	@DeleteMapping("/{dealId}/attachments/{attachId}")
	public ResponseEntity<Void> deleteAttachment(@PathVariable Integer dealId, @PathVariable Long attachId) {
		service.deleteAttachment(dealId, attachId);
		return ResponseEntity.ok().build();
	}

	// FIX: download path also updated to /deals/attachments/download/{fileName}
	@GetMapping("/attachments/download/{fileName}")
	public ResponseEntity<Resource> downloadAttachment(@PathVariable String fileName) {
		DealAttachment att = service.getAttachmentByFileName(fileName);
		File file = new File(att.getFilePath());
		Resource resource = new FileSystemResource(file);
		return ResponseEntity.ok()
				.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + att.getFileOriginalName() + "\"")
				.contentType(MediaType.APPLICATION_OCTET_STREAM).body(resource);
	}

	// ════════════════════════════════════════════════════════════════════════
	// TASKS
	// ════════════════════════════════════════════════════════════════════════

	@GetMapping("/{dealId}/tasks")
	public List<DealTask> getTasks(@PathVariable Integer dealId) {
		return service.getTasks(dealId);
	}

	@PostMapping("/{dealId}/tasks")
	public DealTask addTask(@PathVariable Integer dealId, @RequestBody DealTask task) {
		return service.addTask(dealId, task);
	}

	@PutMapping("/{dealId}/tasks/{taskId}")
	public DealTask updateTask(@PathVariable Integer dealId, @PathVariable Long taskId, @RequestBody DealTask task) {
		return service.updateTask(dealId, taskId, task);
	}

	@DeleteMapping("/{dealId}/tasks/{taskId}")
	public ResponseEntity<Void> deleteTask(@PathVariable Integer dealId, @PathVariable Long taskId) {
		service.deleteTask(dealId, taskId);
		return ResponseEntity.ok().build();
	}

	// ════════════════════════════════════════════════════════════════════════
	// CALLS
	// ════════════════════════════════════════════════════════════════════════

	@GetMapping("/{dealId}/calls")
	public List<DealCall> getCalls(@PathVariable Integer dealId) {
		return service.getCalls(dealId);
	}

	@PostMapping("/{dealId}/calls")
	public DealCall addCall(@PathVariable Integer dealId, @RequestBody DealCall call) {
		return service.addCall(dealId, call);
	}

	@PutMapping("/{dealId}/calls/{callId}")
	public DealCall updateCall(@PathVariable Integer dealId, @PathVariable Long callId, @RequestBody DealCall call) {
		return service.updateCall(dealId, callId, call);
	}

	@DeleteMapping("/{dealId}/calls/{callId}")
	public ResponseEntity<Void> deleteCall(@PathVariable Integer dealId, @PathVariable Long callId) {
		service.deleteCall(dealId, callId);
		return ResponseEntity.ok().build();
	}

	// ════════════════════════════════════════════════════════════════════════
	// INVOICES
	// ════════════════════════════════════════════════════════════════════════

	@GetMapping("/{dealId}/invoices")
	public List<DealInvoice> getInvoices(@PathVariable Integer dealId) {
		return service.getInvoices(dealId);
	}

	@PostMapping("/{dealId}/invoices")
	public DealInvoice addInvoice(@PathVariable Integer dealId, @RequestBody DealInvoice invoice) {
		return service.addInvoice(dealId, invoice);
	}

	@PutMapping("/{dealId}/invoices/{invoiceId}")
	public DealInvoice updateInvoice(@PathVariable Integer dealId, @PathVariable Long invoiceId,
			@RequestBody DealInvoice invoice) {
		return service.updateInvoice(dealId, invoiceId, invoice);
	}

	@DeleteMapping("/{dealId}/invoices/{invoiceId}")
	public ResponseEntity<Void> deleteInvoice(@PathVariable Integer dealId, @PathVariable Long invoiceId) {
		service.deleteInvoice(dealId, invoiceId);
		return ResponseEntity.ok().build();
	}

	// ════════════════════════════════════════════════════════════════════════
	// SALES ORDERS
	// ════════════════════════════════════════════════════════════════════════

	@GetMapping("/salesorders/all")
	public List<DealSalesOrder> getAllSalesOrders() {
		return service.getAllSalesOrders();
	}

	@GetMapping("/{dealId}/salesorders")
	public List<DealSalesOrder> getSalesOrders(@PathVariable Integer dealId) {
		return service.getSalesOrders(dealId);
	}

	@PostMapping("/{dealId}/salesorders")
	public DealSalesOrder addSalesOrder(@PathVariable Integer dealId, @RequestBody DealSalesOrder so) {
		return service.addSalesOrder(dealId, so);
	}

	@PostMapping("/salesorders/bulk")
	public ResponseEntity<Map<String, Object>> bulkCreateSalesOrders(@RequestBody List<DealSalesOrder> soList) {

		List<DealSalesOrder> saved = new ArrayList<>();
		List<Map<String, Object>> failed = new ArrayList<>();

		for (int i = 0; i < soList.size(); i++) {
			DealSalesOrder so = soList.get(i);
			try {
				if (so.getDealId() == null) {
					Map<String, Object> err = new HashMap<>();
					err.put("index", i);
					err.put("subject", so.getSubject());
					err.put("error", "dealId is required");
					failed.add(err);
					continue;
				}
				DealSalesOrder result = service.addSalesOrder(so.getDealId(), so);
				saved.add(result);
			} catch (Exception e) {
				Map<String, Object> err = new HashMap<>();
				err.put("index", i);
				err.put("subject", so.getSubject());
				err.put("error", e.getMessage());
				failed.add(err);
			}
		}

		Map<String, Object> response = new HashMap<>();
		response.put("saved", saved);
		response.put("failed", failed);
		response.put("total", soList.size());
		response.put("savedCount", saved.size());
		response.put("failedCount", failed.size());

		return ResponseEntity.ok(response);
	}

	@PostMapping("/salesorders/cleanup-duplicates")
	public ResponseEntity<Map<String, Object>> cleanupDuplicateSalesOrders() {
		return ResponseEntity.ok(service.cleanupDuplicateSalesOrders());
	}

	@GetMapping("/salesorders/cleanup-duplicates")
	public ResponseEntity<Map<String, Object>> getCleanupDuplicateSalesOrders() {
		return ResponseEntity.ok(service.cleanupDuplicateSalesOrders());
	}

	@PostMapping("/salesorders/reprice-work-orders")
	public ResponseEntity<Map<String, Object>> repriceWorkOrders() {
		return ResponseEntity.ok(service.repriceWorkOrderSalesOrders());
	}

	@GetMapping("/salesorders/reprice-work-orders")
	public ResponseEntity<Map<String, Object>> getRepriceWorkOrders() {
		return ResponseEntity.ok(service.repriceWorkOrderSalesOrders());
	}

	@PutMapping("/{dealId}/salesorders/{soId}")
	public DealSalesOrder updateSalesOrder(@PathVariable Integer dealId, @PathVariable Long soId,
			@RequestBody DealSalesOrder so) {
		return service.updateSalesOrder(dealId, soId, so);
	}

	@DeleteMapping("/{dealId}/salesorders/{soId}")
	public ResponseEntity<Void> deleteSalesOrder(@PathVariable Integer dealId, @PathVariable Long soId) {
		service.deleteSalesOrder(dealId, soId);
		return ResponseEntity.ok().build();
	}

	// ════════════════════════════════════════════════════════════════════════
	// QUOTES
	// ════════════════════════════════════════════════════════════════════════

	@GetMapping("/{dealId}/quotes")
	public List<DealQuote> getQuotes(@PathVariable Integer dealId) {
		return service.getQuotes(dealId);
	}

	@PostMapping("/{dealId}/quotes")
	public DealQuote addQuote(@PathVariable Integer dealId, @RequestBody DealQuote quote) {
		return service.addQuote(dealId, quote);
	}

	@PutMapping("/{dealId}/quotes/{quoteId}")
	public DealQuote updateQuote(@PathVariable Integer dealId, @PathVariable Long quoteId,
			@RequestBody DealQuote quote) {
		return service.updateQuote(dealId, quoteId, quote);
	}

	@DeleteMapping("/{dealId}/quotes/{quoteId}")
	public ResponseEntity<Void> deleteQuote(@PathVariable Integer dealId, @PathVariable Long quoteId) {
		service.deleteQuote(dealId, quoteId);
		return ResponseEntity.ok().build();
	}

	// ── Quotes: direct bulk create (all-at-once, no review step) ────────────
	@PostMapping("/quotes/bulk")
	public ResponseEntity<Map<String, Object>> bulkCreateQuotes(@RequestBody List<DealQuote> quoteList) {
		Map<String, Object> result = service.bulkCreateQuotes(quoteList);
		return ResponseEntity.ok(result);
	}

	@GetMapping("/{dealId}/stagehistory")
	public List<DealStageHistory> getStageHistory(@PathVariable Integer dealId) {
		return service.getStageHistory(dealId);
	}

	@PostMapping("/{dealId}/moveStage")
	public Map<String, Object> moveStage(@PathVariable Integer dealId, @RequestBody Map<String, Object> body) {
		return service.moveStage(dealId, body);
	}
}