package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

/**
 * Core service for Inventory → Warehouse workflow: putaway, bin allocation,
 * FIFO/FEFO/LEFO picking, expiry checks, dead-stock.
 */
@Service
public class InventoryAllocationService {

	@Autowired
	private InventoryAllocationRepository allocationRepo;
	@Autowired
	private InventoryMovementLogRepository movementRepo;
	@Autowired
	private StockExpiryTrackerRepository expiryRepo;
	@Autowired
	private BinMasterRepository binRepo;
	@Autowired
	private Inventory_Repository inventoryRepo;
	@Autowired
	private AppUserServiceImpl appUserService;

	// ─── Putaway / Bin Allocation ─────────────────────────────────────────────

	/**
	 * Allocate received inventory to a specific warehouse → rack → bin. Creates or
	 * increments an InventoryAllocation record and logs the movement.
	 */
	@Transactional
	public InventoryAllocation allocateToBin(Long inventoryId, Integer warehouseId, Integer rackId, Integer binId,
			Double qty, String performedBy) {
		Long accountId = appUserService.getLoggedInUserAccountId();

		Inventory_t inv = inventoryRepo.findById(inventoryId)
				.orElseThrow(() -> new RuntimeException("Inventory record not found: " + inventoryId));

		if (inv.getQty() < qty)
			throw new RuntimeException("Insufficient stock. Available: " + inv.getQty());

		// Find or create allocation record
		Optional<InventoryAllocation> existing = allocationRepo
				.findByInventoryIdAndWarehouseIdAndRackIdAndBinIdAndBatchNo(inventoryId, warehouseId, rackId, binId,
						inv.getBatchId() != null ? inv.getBatchId() : "");

		InventoryAllocation alloc;
		if (existing.isPresent()) {
			alloc = existing.get();
			alloc.setAvailableQty(alloc.getAvailableQty() + qty);
		} else {
			alloc = new InventoryAllocation();
			alloc.setAccountId(accountId);
			alloc.setInventoryId(inventoryId);
			alloc.setProductId(inv.getItemId());
			alloc.setProductName(inv.getItemName());
			alloc.setSkuCode(inv.getSkuCode() != null ? inv.getSkuCode() : inv.getItemCode());
			alloc.setWarehouseId(warehouseId);
			alloc.setRackId(rackId);
			alloc.setBinId(binId);
			alloc.setBatchNo(inv.getBatchId() != null ? inv.getBatchId() : "");
			alloc.setSerialNo(inv.getSerialNo());
			alloc.setExpiryDate(inv.getExpiryDate());
			alloc.setManufactureDate(inv.getManufactureDate());
			alloc.setAvailableQty(qty);
			alloc.setReservedQty(0.0);
			alloc.setBlockedQty(0.0);
			alloc.setAllocationStrategy(inv.getAllocationStrategy() != null ? inv.getAllocationStrategy() : "FIFO");
			alloc.setStatus("ACTIVE");
		}
		InventoryAllocation saved = allocationRepo.save(alloc);

		// Update bin occupancy
		updateBinOccupancy(binId);

		// Log movement
		logMovement(accountId, inventoryId, inv.getItemId(), inv.getItemName(), inv.getBatchId(), "BIN_ALLOCATION",
				null, null, null, warehouseId, rackId, binId, qty, "PUTAWAY-" + inventoryId, performedBy, null);

		// Register in expiry tracker if expiry date set
		if (inv.getExpiryDate() != null) {
			registerExpiryTracker(accountId, inventoryId, saved.getId(), inv, warehouseId, rackId, binId, qty);
		}

		return saved;
	}

	// ─── FIFO / FEFO / LEFO Picking ───────────────────────────────────────────

	/**
	 * Pick qty from the best available allocation according to strategy. FIFO =
	 * oldest creation date first. FEFO = earliest expiry date first. LEFO = latest
	 * expiry date first (for items that improve with age).
	 */
	@Transactional
	public List<InventoryAllocation> pickStock(Long productId, Integer warehouseId, Double requiredQty, String strategy,
			String referenceNo, String performedBy) {
		Long accountId = appUserService.getLoggedInUserAccountId();

		List<InventoryAllocation> candidates = allocationRepo
				.findByProductId(productId).stream().filter(a -> a.getWarehouseId().equals(warehouseId)
						&& "ACTIVE".equals(a.getStatus()) && a.getAvailableQty() > 0)
				.collect(java.util.stream.Collectors.toList());

		// Sort by strategy
		sortByStrategy(candidates, strategy != null ? strategy : "FIFO");

		List<InventoryAllocation> picked = new ArrayList<>();
		double remaining = requiredQty;

		for (InventoryAllocation alloc : candidates) {
			if (remaining <= 0)
				break;
			double pickQty = Math.min(alloc.getAvailableQty(), remaining);
			alloc.setAvailableQty(alloc.getAvailableQty() - pickQty);
			alloc.setReservedQty(alloc.getReservedQty() + pickQty);
			allocationRepo.save(alloc);
			updateBinOccupancy(alloc.getBinId());

			logMovement(accountId, alloc.getInventoryId(), productId, alloc.getProductName(), alloc.getBatchNo(),
					"PICK", warehouseId, alloc.getRackId(), alloc.getBinId(), null, null, null, pickQty, referenceNo,
					performedBy, null);

			picked.add(alloc);
			remaining -= pickQty;
		}

		if (remaining > 0)
			throw new RuntimeException("Insufficient stock for product " + productId + ". Short by: " + remaining);

		return picked;
	}

	// ─── Expiry & Dead-Stock Checks ───────────────────────────────────────────

	public List<InventoryAllocation> getExpiringSoon(int daysAhead) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		LocalDate cutoff = LocalDate.now().plusDays(daysAhead);
		return allocationRepo.findExpiringSoon(accountId, cutoff);
	}

	public List<InventoryAllocation> getDeadStock() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return allocationRepo.findDeadStock(accountId);
	}

	public List<InventoryAllocation> getByWarehouse(Integer warehouseId) {
		return allocationRepo.findByWarehouseId(warehouseId);
	}

	public List<InventoryAllocation> getByProduct(Long productId) {
		return allocationRepo.findByProductId(productId);
	}

	public List<InventoryAllocation> getByBin(Integer binId, Integer warehouseId) {
		return allocationRepo.findByWarehouseIdAndBinId(warehouseId, binId);
	}

	// ─── Dashboard aggregation ────────────────────────────────────────────────

	public Map<String, Object> getWarehouseUtilisation(Integer warehouseId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Double totalQty = allocationRepo.getTotalQtyByWarehouse(warehouseId, accountId);
		Map<String, Object> result = new HashMap<>();
		result.put("warehouseId", warehouseId);
		result.put("totalAllocatedQty", totalQty != null ? totalQty : 0.0);
		result.put("expiringIn30Days",
				getExpiringSoon(30).stream().filter(a -> warehouseId.equals(a.getWarehouseId())).count());
		result.put("deadStockCount",
				getDeadStock().stream().filter(a -> warehouseId.equals(a.getWarehouseId())).count());
		return result;
	}

	// ─── Movement history ─────────────────────────────────────────────────────

	public List<InventoryMovementLog> getMovementByInventory(Long inventoryId) {
		return movementRepo.findByInventoryIdOrderByCreatedAtDesc(inventoryId);
	}

	public List<InventoryMovementLog> getMovementByProduct(Long productId) {
		return movementRepo.findByProductIdOrderByCreatedAtDesc(productId);
	}

	// ─── Helpers ─────────────────────────────────────────────────────────────

	private void sortByStrategy(List<InventoryAllocation> list, String strategy) {
		switch (strategy.toUpperCase()) {
		case "FEFO":
			list.sort(Comparator.comparing(a -> a.getExpiryDate() != null ? a.getExpiryDate() : LocalDate.MAX));
			break;
		case "LEFO":
			list.sort(Comparator
					.comparing((InventoryAllocation a) -> a.getExpiryDate() != null ? a.getExpiryDate() : LocalDate.MIN)
					.reversed());
			break;
		case "FIFO":
		default:
			list.sort(Comparator.comparing(a -> a.getCreatedAt() != null ? a.getCreatedAt() : new Date(0)));
			break;
		}
	}

	private void updateBinOccupancy(Integer binId) {
		if (binId == null)
			return;
		binRepo.findById(binId).ifPresent(bin -> {
			List<InventoryAllocation> inBin = allocationRepo.findByWarehouseIdAndBinId(bin.getWarehouseId(), binId);
			double total = inBin.stream().mapToDouble(a -> a.getAvailableQty() + a.getReservedQty()).sum();
			if (total == 0)
				bin.setOccupancyStatus("EMPTY");
			else if (bin.getMaxWeight() != null && total >= bin.getMaxWeight())
				bin.setOccupancyStatus("FULL");
			else
				bin.setOccupancyStatus("PARTIALLY_FILLED");
			binRepo.save(bin);
		});
	}

	private void logMovement(Long accountId, Long inventoryId, Long productId, String productName, String batchNo,
			String movementType, Integer fromWarehouse, Integer fromRack, Integer fromBin, Integer toWarehouse,
			Integer toRack, Integer toBin, Double qty, String refNo, String performedBy, String remarks) {
		InventoryMovementLog log = new InventoryMovementLog();
		log.setAccountId(accountId);
		log.setInventoryId(inventoryId);
		log.setProductId(productId);
		log.setProductName(productName);
		log.setBatchNo(batchNo);
		log.setMovementType(movementType);
		log.setFromWarehouseId(fromWarehouse);
		log.setFromRackId(fromRack);
		log.setFromBinId(fromBin);
		log.setToWarehouseId(toWarehouse);
		log.setToRackId(toRack);
		log.setToBinId(toBin);
		log.setQty(qty);
		log.setReferenceNo(refNo);
		log.setPerformedBy(performedBy);
		log.setRemarks(remarks);
		movementRepo.save(log);
	}

	private void registerExpiryTracker(Long accountId, Long inventoryId, Long allocationId, Inventory_t inv,
			Integer warehouseId, Integer rackId, Integer binId, Double qty) {
		StockExpiryTracker tracker = new StockExpiryTracker();
		tracker.setAccountId(accountId);
		tracker.setInventoryId(inventoryId);
		tracker.setAllocationId(allocationId);
		tracker.setProductId(inv.getItemId());
		tracker.setProductName(inv.getItemName());
		tracker.setSkuCode(inv.getSkuCode());
		tracker.setBatchNo(inv.getBatchId());
		tracker.setWarehouseId(warehouseId);
		tracker.setRackId(rackId);
		tracker.setBinId(binId);
		tracker.setExpiryDate(inv.getExpiryDate());
		tracker.setManufactureDate(inv.getManufactureDate());
		tracker.setQty(qty);
		tracker.setStatus("ACTIVE");
		tracker.setAlertSent(false);
		expiryRepo.save(tracker);
	}
}