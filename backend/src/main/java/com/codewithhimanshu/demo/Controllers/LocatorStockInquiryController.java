package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.DTO.LocatorStockSummaryDTO;
import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Services.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/locator-inquiry")
@CrossOrigin("*")
public class LocatorStockInquiryController {

	@Autowired
	private LocatorStockInquiryService inquiryService;
	@Autowired
	private LocatorCycleCountService cycleService;

	// ─── Stock Inquiry ────────────────────────────────────────────────────────

	@GetMapping("/byLocator/{locatorId}")
	public ResponseEntity<List<InvOnhandLocatorBalance>> byLocator(@PathVariable Integer locatorId) {
		return ResponseEntity.ok(inquiryService.getStockByLocator(locatorId));
	}

	@GetMapping("/bySubinventory/{subinventoryId}")
	public ResponseEntity<List<InvOnhandLocatorBalance>> bySubinventory(@PathVariable Integer subinventoryId) {
		return ResponseEntity.ok(inquiryService.getStockBySubinventory(subinventoryId));
	}

	@GetMapping("/byOrg/{orgId}")
	public ResponseEntity<List<InvOnhandLocatorBalance>> byOrg(@PathVariable String orgId) {
		return ResponseEntity.ok(inquiryService.getStockByOrg(orgId));
	}

	@GetMapping("/byItem/{itemId}")
	public ResponseEntity<List<InvOnhandLocatorBalance>> byItem(@PathVariable Long itemId) {
		return ResponseEntity.ok(inquiryService.getStockByItem(itemId));
	}

	@GetMapping("/totalOnhand")
	public ResponseEntity<Double> totalOnhand(@RequestParam Long itemId, @RequestParam String orgId) {
		return ResponseEntity.ok(inquiryService.getTotalOnhandByItemAndOrg(itemId, orgId));
	}

	@GetMapping("/summary/{subinventoryId}")
	public ResponseEntity<List<LocatorStockSummaryDTO>> summary(@PathVariable Integer subinventoryId) {
		return ResponseEntity.ok(inquiryService.getStockSummaryBySubinventory(subinventoryId));
	}

	// ─── Reports ──────────────────────────────────────────────────────────────

	@GetMapping("/emptyLocators/{subinventoryId}")
	public ResponseEntity<List<LocatorMaster>> emptyLocators(@PathVariable Integer subinventoryId) {
		return ResponseEntity.ok(inquiryService.getEmptyLocators(subinventoryId));
	}

	@GetMapping("/utilization/{subinventoryId}")
	public ResponseEntity<Map<String, Object>> utilization(@PathVariable Integer subinventoryId) {
		return ResponseEntity.ok(inquiryService.getLocatorUtilization(subinventoryId));
	}

	// ─── Transaction History ──────────────────────────────────────────────────

	@GetMapping("/txnByLocator/{locatorId}")
	public ResponseEntity<List<LocatorTransactionLog>> txnByLocator(@PathVariable Integer locatorId) {
		return ResponseEntity.ok(inquiryService.getTxnByLocator(locatorId));
	}

	@GetMapping("/txnByItem/{itemId}")
	public ResponseEntity<List<LocatorTransactionLog>> txnByItem(@PathVariable Long itemId) {
		return ResponseEntity.ok(inquiryService.getTxnByItem(itemId));
	}

	@GetMapping("/txnByReference/{referenceNo}")
	public ResponseEntity<List<LocatorTransactionLog>> txnByReference(@PathVariable String referenceNo) {
		return ResponseEntity.ok(inquiryService.getTxnByReference(referenceNo));
	}

	@GetMapping("/txnByOrgDateRange")
	public ResponseEntity<List<LocatorTransactionLog>> txnByDateRange(@RequestParam String orgId,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
		return ResponseEntity.ok(inquiryService.getTxnByOrgAndDateRange(orgId, from, to));
	}

	// ─── Cycle Count ──────────────────────────────────────────────────────────

	@PostMapping("/cycle-count/open")
	public ResponseEntity<LocatorCycleCount> openCount(@RequestBody LocatorCycleCount count) {
		return ResponseEntity.ok(cycleService.openCount(count));
	}

	@PutMapping("/cycle-count/submit/{id}")
	public ResponseEntity<LocatorCycleCount> submitCount(@PathVariable Long id, @RequestParam Double physicalQty,
			@RequestParam(required = false) String remarks) {
		return ResponseEntity.ok(cycleService.submitCount(id, physicalQty, remarks));
	}

	@PutMapping("/cycle-count/approve/{id}")
	public ResponseEntity<LocatorCycleCount> approveCount(@PathVariable Long id,
			@RequestParam(required = false) String remarks) {
		return ResponseEntity.ok(cycleService.approveCount(id, remarks));
	}

	@PutMapping("/cycle-count/reject/{id}")
	public ResponseEntity<LocatorCycleCount> rejectCount(@PathVariable Long id,
			@RequestParam(required = false) String remarks) {
		return ResponseEntity.ok(cycleService.rejectCount(id, remarks));
	}

	@GetMapping("/cycle-count/getBySubinventory/{subinventoryId}")
	public ResponseEntity<List<LocatorCycleCount>> cycleBySubinventory(@PathVariable Integer subinventoryId) {
		return ResponseEntity.ok(cycleService.getBySubinventory(subinventoryId));
	}

	@GetMapping("/cycle-count/getByOrg/{orgId}")
	public ResponseEntity<List<LocatorCycleCount>> cycleByOrg(@PathVariable String orgId) {
		return ResponseEntity.ok(cycleService.getByOrg(orgId));
	}

	@GetMapping("/cycle-count/getAll")
	public ResponseEntity<List<LocatorCycleCount>> cycleGetAll() {
		return ResponseEntity.ok(cycleService.getAll());
	}

	@GetMapping("/cycle-count/get/{id}")
	public ResponseEntity<LocatorCycleCount> cycleById(@PathVariable Long id) {
		return ResponseEntity.ok(cycleService.getById(id));
	}
}