package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.InventoryAllocation;
import com.codewithhimanshu.demo.Entity.InventoryMovementLog;
import com.codewithhimanshu.demo.Services.InventoryAllocationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin("*")
public class InventoryAllocationController {

	@Autowired
	private InventoryAllocationService service;

	// ── Putaway / bin allocation ──────────────────────────────────────────────

	/**
	 * POST /api/inventory/putaway Body: { inventoryId, warehouseId, rackId, binId,
	 * qty, performedBy }
	 */
	@PostMapping("/putaway")
	public ResponseEntity<InventoryAllocation> putaway(@RequestBody Map<String, Object> body) {
		Long inventoryId = Long.parseLong(body.get("inventoryId").toString());
		Integer warehouseId = Integer.parseInt(body.get("warehouseId").toString());
		Integer rackId = body.get("rackId") != null ? Integer.parseInt(body.get("rackId").toString()) : null;
		Integer binId = body.get("binId") != null ? Integer.parseInt(body.get("binId").toString()) : null;
		Double qty = Double.parseDouble(body.get("qty").toString());
		String performedBy = body.getOrDefault("performedBy", "SYSTEM").toString();

		return ResponseEntity.ok(service.allocateToBin(inventoryId, warehouseId, rackId, binId, qty, performedBy));
	}

	/**
	 * POST /api/inventory/bin-allocation (alias for putaway — kept for report
	 * compat)
	 */
	@PostMapping("/bin-allocation")
	public ResponseEntity<InventoryAllocation> binAllocation(@RequestBody Map<String, Object> body) {
		return putaway(body);
	}

	// ── Picking (FIFO / FEFO / LEFO) ─────────────────────────────────────────

	/**
	 * POST /api/inventory/pick Body: { productId, warehouseId, qty, strategy,
	 * referenceNo, performedBy }
	 */
	@PostMapping("/pick")
	public ResponseEntity<List<InventoryAllocation>> pick(@RequestBody Map<String, Object> body) {
		Long productId = Long.parseLong(body.get("productId").toString());
		Integer warehouseId = Integer.parseInt(body.get("warehouseId").toString());
		Double qty = Double.parseDouble(body.get("qty").toString());
		String strategy = body.getOrDefault("strategy", "FIFO").toString();
		String refNo = body.getOrDefault("referenceNo", "").toString();
		String performedBy = body.getOrDefault("performedBy", "SYSTEM").toString();

		return ResponseEntity.ok(service.pickStock(productId, warehouseId, qty, strategy, refNo, performedBy));
	}

	// ── Queries ───────────────────────────────────────────────────────────────

	@GetMapping("/allocations/warehouse/{warehouseId}")
	public List<InventoryAllocation> getByWarehouse(@PathVariable Integer warehouseId) {
		return service.getByWarehouse(warehouseId);
	}

	@GetMapping("/allocations/product/{productId}")
	public List<InventoryAllocation> getByProduct(@PathVariable Long productId) {
		return service.getByProduct(productId);
	}

	@GetMapping("/allocations/bin/{binId}/warehouse/{warehouseId}")
	public List<InventoryAllocation> getByBin(@PathVariable Integer binId, @PathVariable Integer warehouseId) {
		return service.getByBin(binId, warehouseId);
	}

	// ── Expiry check ──────────────────────────────────────────────────────────

	@GetMapping("/expiry-check")
	public List<InventoryAllocation> expiryCheck(@RequestParam(defaultValue = "30") int daysAhead) {
		return service.getExpiringSoon(daysAhead);
	}

	// ── Dead-stock check ──────────────────────────────────────────────────────

	@GetMapping("/deadstock-check")
	public List<InventoryAllocation> deadStockCheck() {
		return service.getDeadStock();
	}

	// ── Movement log ─────────────────────────────────────────────────────────

	@GetMapping("/movement/inventory/{inventoryId}")
	public List<InventoryMovementLog> movementByInventory(@PathVariable Long inventoryId) {
		return service.getMovementByInventory(inventoryId);
	}

	@GetMapping("/movement/product/{productId}")
	public List<InventoryMovementLog> movementByProduct(@PathVariable Long productId) {
		return service.getMovementByProduct(productId);
	}

	// ── Dashboard ─────────────────────────────────────────────────────────────

	@GetMapping("/dashboard/warehouse-utilization/{warehouseId}")
	public Map<String, Object> warehouseUtilisation(@PathVariable Integer warehouseId) {
		return service.getWarehouseUtilisation(warehouseId);
	}
}