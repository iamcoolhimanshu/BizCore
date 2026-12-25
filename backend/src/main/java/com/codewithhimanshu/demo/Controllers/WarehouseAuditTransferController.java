package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/warehouse")
@CrossOrigin("*")
public class WarehouseAuditTransferController {

	@Autowired
	private InventoryAllocationRepository allocationRepo;

	@Autowired
	private InventoryMovementLogRepository movementRepo;

	@Autowired
	private InventoryEscalationRepository escalationRepo;

	@Autowired
	private AppUserServiceImpl appUserService;

	@PostMapping("/audit")
	public ResponseEntity<Map<String, Object>> startAudit(@RequestBody Map<String, Object> body) {
		Integer warehouseId = Integer.parseInt(body.get("warehouseId").toString());
		String auditorName = body.getOrDefault("auditorName", "SYSTEM").toString();
		Long accountId = appUserService.getLoggedInUserAccountId();

		List<InventoryAllocation> snapshot = allocationRepo.findByWarehouseId(warehouseId);

		List<Map<String, Object>> auditLines = snapshot.stream().map(a -> {
			Map<String, Object> line = new LinkedHashMap<>();
			line.put("allocationId", a.getId());
			line.put("productId", a.getProductId());
			line.put("productName", a.getProductName());
			line.put("skuCode", a.getSkuCode());
			line.put("batchNo", a.getBatchNo());
			line.put("rackId", a.getRackId());
			line.put("binId", a.getBinId());
			line.put("systemQty", a.getAvailableQty());
			line.put("physicalQty", null); // to be filled by auditor
			line.put("variance", null);
			return line;
		}).collect(Collectors.toList());

		Map<String, Object> result = new LinkedHashMap<>();
		result.put("auditSession", "AUD-" + System.currentTimeMillis());
		result.put("warehouseId", warehouseId);
		result.put("auditorName", auditorName);
		result.put("auditedAt", LocalDateTime.now().toString());
		result.put("totalLines", auditLines.size());
		result.put("auditLines", auditLines);

		return ResponseEntity.ok(result);
	}

	/**
	 * Compare physical count vs system stock. Logs mismatches as escalations. Body:
	 * { warehouseId, auditorName, lines: [ { allocationId, physicalQty } ] }
	 */
	@PostMapping("/audit/compare")
	public ResponseEntity<Map<String, Object>> compareAudit(@RequestBody Map<String, Object> body) {
		Integer warehouseId = Integer.parseInt(body.get("warehouseId").toString());
		String auditorName = body.getOrDefault("auditorName", "SYSTEM").toString();
		Long accountId = appUserService.getLoggedInUserAccountId();

		@SuppressWarnings("unchecked")
		List<Map<String, Object>> lines = (List<Map<String, Object>>) body.get("lines");

		List<Map<String, Object>> mismatches = new ArrayList<>();
		int totalLines = 0;
		int matchedLines = 0;

		for (Map<String, Object> line : lines) {
			Long allocId = Long.parseLong(line.get("allocationId").toString());
			Double physQty = Double.parseDouble(line.get("physicalQty").toString());
			totalLines++;

			allocationRepo.findById(allocId).ifPresent(alloc -> {
				double systemQty = alloc.getAvailableQty();
				double variance = physQty - systemQty;

				if (Math.abs(variance) > 0.001) {
					Map<String, Object> mismatch = new LinkedHashMap<>();
					mismatch.put("allocationId", allocId);
					mismatch.put("skuCode", alloc.getSkuCode());
					mismatch.put("productName", alloc.getProductName());
					mismatch.put("binId", alloc.getBinId());
					mismatch.put("systemQty", systemQty);
					mismatch.put("physicalQty", physQty);
					mismatch.put("variance", variance);
					mismatches.add(mismatch);

					// Create an escalation for audit mismatch
					InventoryEscalation esc = new InventoryEscalation();
					esc.setAccountId(accountId);
					esc.setAllocationId(allocId);
					esc.setInventoryId(alloc.getInventoryId());
					esc.setProductId(alloc.getProductId());
					esc.setProductName(alloc.getProductName());
					esc.setSkuCode(alloc.getSkuCode());
					esc.setWarehouseId(warehouseId);
					esc.setBinId(alloc.getBinId());
					esc.setCurrentQty(physQty);
					esc.setThresholdQty(systemQty);
					esc.setEscalationType("AUDIT_MISMATCH");
					esc.setSeverity(Math.abs(variance) > 10 ? "HIGH" : "MEDIUM");
					esc.setMessage("Audit mismatch: SKU " + alloc.getSkuCode() + " | System: " + systemQty
							+ " | Physical: " + physQty + " | Variance: " + variance + " | Auditor: " + auditorName);
					esc.setStatus("OPEN");
					escalationRepo.save(esc);

					// Log movement as AUDIT_ADJUSTMENT
					InventoryMovementLog log = new InventoryMovementLog();
					log.setAccountId(accountId);
					log.setInventoryId(alloc.getInventoryId());
					log.setProductId(alloc.getProductId());
					log.setProductName(alloc.getProductName());
					log.setBatchNo(alloc.getBatchNo());
					log.setMovementType("AUDIT_ADJUSTMENT");
					log.setFromWarehouseId(warehouseId);
					log.setQty(variance);
					log.setReferenceNo("AUDIT-" + System.currentTimeMillis());
					log.setPerformedBy(auditorName);
					log.setRemarks("Physical count variance: " + variance);
					movementRepo.save(log);
				}
			});
		}

		Map<String, Object> result = new LinkedHashMap<>();
		result.put("warehouseId", warehouseId);
		result.put("totalLines", totalLines);
		result.put("matchedLines", totalLines - mismatches.size());
		result.put("mismatchLines", mismatches.size());
		result.put("mismatches", mismatches);
		result.put("escalationsCreated", mismatches.size());

		return ResponseEntity.ok(result);
	}

	// ── POST /api/warehouse/transfer ──────────────────────────────────────────
	/**
	 * Transfer stock between warehouses. Body: { fromWarehouseId, toWarehouseId,
	 * allocationId, qty, performedBy, remarks }
	 */
	@PostMapping("/transfer")
	public ResponseEntity<Map<String, Object>> transferStock(@RequestBody Map<String, Object> body) {
		Long allocId = Long.parseLong(body.get("allocationId").toString());
		Integer fromWh = Integer.parseInt(body.get("fromWarehouseId").toString());
		Integer toWh = Integer.parseInt(body.get("toWarehouseId").toString());
		Double qty = Double.parseDouble(body.get("qty").toString());
		String performedBy = body.getOrDefault("performedBy", "SYSTEM").toString();
		String remarks = body.getOrDefault("remarks", "Inter-warehouse transfer").toString();
		Long accountId = appUserService.getLoggedInUserAccountId();

		InventoryAllocation source = allocationRepo.findById(allocId)
				.orElseThrow(() -> new RuntimeException("Allocation not found: " + allocId));

		if (source.getAvailableQty() < qty)
			throw new RuntimeException("Insufficient qty. Available: " + source.getAvailableQty());

		// Deduct from source
		source.setAvailableQty(source.getAvailableQty() - qty);
		allocationRepo.save(source);

		// Create allocation at destination (no specific rack/bin — pending putaway)
		InventoryAllocation dest = new InventoryAllocation();
		dest.setAccountId(accountId);
		dest.setInventoryId(source.getInventoryId());
		dest.setProductId(source.getProductId());
		dest.setProductName(source.getProductName());
		dest.setSkuCode(source.getSkuCode());
		dest.setWarehouseId(toWh);
		dest.setBatchNo(source.getBatchNo());
		dest.setSerialNo(source.getSerialNo());
		dest.setExpiryDate(source.getExpiryDate());
		dest.setManufactureDate(source.getManufactureDate());
		dest.setAvailableQty(qty);
		dest.setReservedQty(0.0);
		dest.setBlockedQty(0.0);
		dest.setAllocationStrategy(source.getAllocationStrategy());
		dest.setStatus("ACTIVE");
		InventoryAllocation savedDest = allocationRepo.save(dest);

		// Log OUT
		InventoryMovementLog logOut = new InventoryMovementLog();
		logOut.setAccountId(accountId);
		logOut.setInventoryId(source.getInventoryId());
		logOut.setProductId(source.getProductId());
		logOut.setProductName(source.getProductName());
		logOut.setBatchNo(source.getBatchNo());
		logOut.setMovementType("TRANSFER_OUT");
		logOut.setFromWarehouseId(fromWh);
		logOut.setFromRackId(source.getRackId());
		logOut.setFromBinId(source.getBinId());
		logOut.setToWarehouseId(toWh);
		logOut.setQty(qty);
		logOut.setReferenceNo("TXF-" + System.currentTimeMillis());
		logOut.setPerformedBy(performedBy);
		logOut.setRemarks(remarks);
		movementRepo.save(logOut);

		// Log IN
		InventoryMovementLog logIn = new InventoryMovementLog();
		logIn.setAccountId(accountId);
		logIn.setInventoryId(source.getInventoryId());
		logIn.setProductId(source.getProductId());
		logIn.setProductName(source.getProductName());
		logIn.setBatchNo(source.getBatchNo());
		logIn.setMovementType("TRANSFER_IN");
		logIn.setFromWarehouseId(fromWh);
		logIn.setToWarehouseId(toWh);
		logIn.setQty(qty);
		logIn.setReferenceNo(logOut.getReferenceNo());
		logIn.setPerformedBy(performedBy);
		logIn.setRemarks(remarks);
		movementRepo.save(logIn);

		Map<String, Object> result = new LinkedHashMap<>();
		result.put("status", "SUCCESS");
		result.put("transferRef", logOut.getReferenceNo());
		result.put("fromWarehouseId", fromWh);
		result.put("toWarehouseId", toWh);
		result.put("qty", qty);
		result.put("newAllocationId", savedDest.getId());
		result.put("sourceRemainingQty", source.getAvailableQty());

		return ResponseEntity.ok(result);
	}

	// ── GET /api/dashboard/inventory-visibility ───────────────────────────────
	/**
	 * Unified inventory visibility dashboard — warehouse-wise + product-wise
	 * summary.
	 */
	@GetMapping("/dashboard/inventory-visibility")
	public ResponseEntity<Map<String, Object>> inventoryVisibility() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		List<InventoryAllocation> all = allocationRepo.findByAccountId(accountId);

		// Group by warehouseId
		Map<Integer, DoubleSummaryStatistics> byWarehouse = all.stream()
				.collect(Collectors.groupingBy(InventoryAllocation::getWarehouseId,
						Collectors.summarizingDouble(InventoryAllocation::getAvailableQty)));

		// Group by productId
		Map<Long, DoubleSummaryStatistics> byProduct = all.stream().filter(a -> a.getProductId() != null)
				.collect(Collectors.groupingBy(InventoryAllocation::getProductId,
						Collectors.summarizingDouble(InventoryAllocation::getAvailableQty)));

		List<Map<String, Object>> warehouseSummary = byWarehouse.entrySet().stream().map(e -> {
			Map<String, Object> m = new LinkedHashMap<>();
			m.put("warehouseId", e.getKey());
			m.put("totalQty", e.getValue().getSum());
			m.put("skuCount", e.getValue().getCount());
			return m;
		}).collect(Collectors.toList());

		Map<String, Object> result = new LinkedHashMap<>();
		result.put("totalAllocations", all.size());
		result.put("warehouseSummary", warehouseSummary);
		result.put("uniqueProducts", byProduct.size());
		result.put("activeAllocations", all.stream().filter(a -> "ACTIVE".equals(a.getStatus())).count());
		result.put("expiredAllocations", all.stream().filter(a -> "EXPIRED".equals(a.getStatus())).count());

		return ResponseEntity.ok(result);
	}
}