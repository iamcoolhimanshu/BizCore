package com.codewithhimanshu.demo.schedular;

import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class InventoryScheduler {

    private static final Logger log = LoggerFactory.getLogger(InventoryScheduler.class);

    @Autowired
    private StockExpiryTrackerRepository expiryRepo;

    @Autowired
    private InventoryAllocationRepository allocationRepo;

    @Autowired
    private Inventory_Repository inventoryRepo;

    @Autowired
    private InventoryEscalationRepository escalationRepo;

    @Autowired
    private StockRecommendationRepository recommendationRepo;

    // ── 1. Expiry Check — runs every day at 6 AM ──────────────────────────────

    @Scheduled(cron = "0 0 6 * * *")
    @Transactional
    public void runExpiryCheck() {
        log.info("[InventoryScheduler] Running expiry check...");
        LocalDate today = LocalDate.now();
        LocalDate warn30 = today.plusDays(30);
        LocalDate warn7  = today.plusDays(7);

        List<StockExpiryTracker> active = expiryRepo.findByStatus("ACTIVE");

        for (StockExpiryTracker tracker : active) {
            LocalDate exp = tracker.getExpiryDate();
            if (exp == null) continue;

            if (exp.isBefore(today) || exp.isEqual(today)) {
                tracker.setStatus("EXPIRED");
                escalate(tracker.getAccountId(), tracker.getInventoryId(),
                         tracker.getAllocationId(), tracker.getProductId(),
                         tracker.getProductName(), tracker.getSkuCode(),
                         tracker.getWarehouseId(), tracker.getRackId(), tracker.getBinId(),
                         tracker.getQty(), 0.0,
                         "EXPIRY_CRITICAL", "CRITICAL",
                         "Stock EXPIRED: SKU " + tracker.getSkuCode() + " batch " + tracker.getBatchNo()
                         + " expired on " + exp);

            } else if (exp.isBefore(warn7) || exp.isEqual(warn7)) {
                tracker.setStatus("EXPIRING_SOON");
                tracker.setAlertDaysBefore(7);
                if (!Boolean.TRUE.equals(tracker.getAlertSent())) {
                    escalate(tracker.getAccountId(), tracker.getInventoryId(),
                             tracker.getAllocationId(), tracker.getProductId(),
                             tracker.getProductName(), tracker.getSkuCode(),
                             tracker.getWarehouseId(), tracker.getRackId(), tracker.getBinId(),
                             tracker.getQty(), 0.0,
                             "EXPIRY_WARNING", "HIGH",
                             "Stock expires in ≤7 days: SKU " + tracker.getSkuCode() + " | Expiry: " + exp);
                    tracker.setAlertSent(true);
                }

            } else if (exp.isBefore(warn30) || exp.isEqual(warn30)) {
                if (!Boolean.TRUE.equals(tracker.getAlertSent())) {
                    tracker.setStatus("EXPIRING_SOON");
                    tracker.setAlertDaysBefore(30);
                    escalate(tracker.getAccountId(), tracker.getInventoryId(),
                             tracker.getAllocationId(), tracker.getProductId(),
                             tracker.getProductName(), tracker.getSkuCode(),
                             tracker.getWarehouseId(), tracker.getRackId(), tracker.getBinId(),
                             tracker.getQty(), 0.0,
                             "EXPIRY_WARNING", "MEDIUM",
                             "Stock expires in ≤30 days: SKU " + tracker.getSkuCode() + " | Expiry: " + exp);
                    tracker.setAlertSent(true);
                }
            }

            expiryRepo.save(tracker);
        }
        log.info("[InventoryScheduler] Expiry check complete. Processed {} records.", active.size());
    }

    // ── 2. Low Stock / Reorder Check — runs every day at 7 AM ────────────────

    @Scheduled(cron = "0 0 7 * * *")
    @Transactional
    public void runLowStockCheck() {
        log.info("[InventoryScheduler] Running low-stock / reorder check...");

        List<Inventory_t> all = inventoryRepo.findAll();
        for (Inventory_t inv : all) {
            if (inv.getReorderLevel() == null || inv.getReorderLevel() <= 0) continue;

            double available = inv.getQty() - (inv.getReservedQty() != null ? inv.getReservedQty() : 0.0)
                               - (inv.getBlockedQty() != null ? inv.getBlockedQty() : 0.0);

            if (available <= inv.getReorderLevel()) {
                // Only create escalation if no OPEN one exists for same inventory
                List<InventoryEscalation> existing =
                        escalationRepo.findByInventoryIdOrderByCreatedAtDesc(inv.getId());
                boolean alreadyOpen = existing.stream()
                        .anyMatch(e -> "OPEN".equals(e.getStatus()) && "LOW_STOCK".equals(e.getEscalationType()));

                if (!alreadyOpen) {
                    escalate(inv.getAccountId(), inv.getId(), null, inv.getItemId(),
                             inv.getItemName(), inv.getSkuCode(),
                             inv.getWarehouseId(), inv.getRackId(), inv.getBinId(),
                             available, inv.getReorderLevel(),
                             "LOW_STOCK", available <= 0 ? "CRITICAL" : "HIGH",
                             "Stock below reorder level. Current: " + available
                             + " | Reorder Level: " + inv.getReorderLevel());

                    // Create recommendation
                    createRecommendation(inv, available);
                }
            }
        }
        log.info("[InventoryScheduler] Low-stock check complete.");
    }

    // ── 3. Dead Stock Check — runs every Sunday at 8 AM ──────────────────────

    @Scheduled(cron = "0 0 8 * * SUN")
    @Transactional
    public void runDeadStockCheck() {
        log.info("[InventoryScheduler] Running dead-stock check...");

        List<InventoryAllocation> dead = allocationRepo.findDeadStockAll();
        for (InventoryAllocation alloc : dead) {
            if ("DEAD_STOCK".equals(alloc.getStatus())) continue;

            alloc.setStatus("DEAD_STOCK");
            allocationRepo.save(alloc);

            escalate(alloc.getAccountId(), alloc.getInventoryId(), alloc.getId(),
                     alloc.getProductId(), alloc.getProductName(), alloc.getSkuCode(),
                     alloc.getWarehouseId(), alloc.getRackId(), alloc.getBinId(),
                     alloc.getAvailableQty(), 0.0,
                     "DEAD_STOCK", "MEDIUM",
                     "Dead stock detected: SKU " + alloc.getSkuCode()
                     + " | Qty: " + alloc.getAvailableQty() + " | No movement in 90+ days");
        }
        log.info("[InventoryScheduler] Dead-stock check complete. Flagged {} items.", dead.size());
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private void escalate(Long accountId, Long inventoryId, Long allocationId,
                          Long productId, String productName, String skuCode,
                          Integer warehouseId, Integer rackId, Integer binId,
                          Double currentQty, Double thresholdQty,
                          String type, String severity, String message) {
        InventoryEscalation esc = new InventoryEscalation();
        esc.setAccountId(accountId);
        esc.setInventoryId(inventoryId);
        esc.setAllocationId(allocationId);
        esc.setProductId(productId);
        esc.setProductName(productName);
        esc.setSkuCode(skuCode);
        esc.setWarehouseId(warehouseId);
        esc.setRackId(rackId);
        esc.setBinId(binId);
        esc.setCurrentQty(currentQty);
        esc.setThresholdQty(thresholdQty);
        esc.setEscalationType(type);
        esc.setSeverity(severity);
        esc.setMessage(message);
        esc.setStatus("OPEN");
        esc.setNotificationSent(false);
        escalationRepo.save(esc);
    }

    private void createRecommendation(Inventory_t inv, double currentQty) {
        // Skip if an OPEN recommendation already exists
        boolean exists = recommendationRepo
                .findByInventoryIdAndStatus(inv.getId(), "OPEN")
                .stream().anyMatch(r -> "AUTO_REORDER".equals(r.getRecommendationType()));
        if (exists) return;

        StockRecommendation rec = new StockRecommendation();
        rec.setAccountId(inv.getAccountId());
        rec.setInventoryId(inv.getId());
        rec.setProductId(inv.getItemId());
        rec.setProductName(inv.getItemName());
        rec.setSkuCode(inv.getSkuCode() != null ? inv.getSkuCode() : inv.getItemCode());
        rec.setWarehouseId(inv.getWarehouseId());
        rec.setCurrentQty(currentQty);
        rec.setReorderLevel(inv.getReorderLevel());
        rec.setRecommendedQty(inv.getReorderLevel() * 2); // suggest 2x reorder level
        rec.setRecommendationType("AUTO_REORDER");
        rec.setReason("Stock fell below reorder level (" + inv.getReorderLevel() + "). Current: " + currentQty);
        rec.setStatus("OPEN");
        rec.setValidTill(LocalDate.now().plusDays(7));
        recommendationRepo.save(rec);
    }
}