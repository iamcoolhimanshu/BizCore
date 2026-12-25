package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.DTO.LocatorTransactionRequest;
import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LocatorTransactionService {

	private final InvOnhandLocatorBalanceRepository balanceRepo;
	private final LocatorTransactionLogRepository txnLogRepo;
	private final InvSubinventoryRepository subInvRepo;
	private final LocatorMasterRepository locatorRepo;
	private final LocatorMasterService locatorMasterService;
	private final AppUserServiceImpl appUserService;
	private final Inventory_Repository inventoryRepo;
	private final StockLedger_Repository ledgerRepo;

	@Transactional
	public InvOnhandLocatorBalance grn(LocatorTransactionRequest req) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		validateRequest(req, false);

		LocatorMaster locator = locatorMasterService.validateAndResolveLocator(req.getSubinventoryId(),
				req.getLocatorId(), accountId);

		InvOnhandLocatorBalance balance = getOrCreateBalance(req, locator, accountId);
		double before = balance.getQtyOnHand();
		balance.setQtyOnHand(before + req.getQty());
		balance.setLastTxnAt(LocalDateTime.now());
		balance = balanceRepo.save(balance);

		postLog(req, locator, "GRN", req.getQty(), before, balance.getQtyOnHand(), accountId);
		return balance;
	}

	@Transactional
	public Map<String, InvOnhandLocatorBalance> putAway(LocatorTransactionRequest req) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (req.getToLocatorId() == null)
			throw new RuntimeException("toLocatorId is required for PUT_AWAY");
		validateRequest(req, false);

		Integer dstSubId = req.getToSubinventoryId() != null ? req.getToSubinventoryId() : req.getSubinventoryId();

		LocatorMaster fromLocator = locatorMasterService.validateAndResolveLocator(req.getSubinventoryId(),
				req.getLocatorId(), accountId);
		LocatorMaster toLocator = locatorMasterService.validateAndResolveLocator(dstSubId, req.getToLocatorId(),
				accountId);

		InvOnhandLocatorBalance src = getOrCreateBalance(
				buildReqForLocator(req, req.getSubinventoryId(), req.getLocatorId(), fromLocator), fromLocator,
				accountId);
		double srcBefore = src.getQtyOnHand();

		checkSufficientStock(src, req.getQty());

		src.setQtyOnHand(Math.max(0.0, srcBefore - req.getQty()));
		src.setLastTxnAt(LocalDateTime.now());
		balanceRepo.save(src);

		InvOnhandLocatorBalance dst = getOrCreateBalance(
				buildReqForLocator(req, dstSubId, req.getToLocatorId(), toLocator), toLocator, accountId);
		double dstBefore = dst.getQtyOnHand();
		dst.setQtyOnHand(dstBefore + req.getQty());
		dst.setLastTxnAt(LocalDateTime.now());
		balanceRepo.save(dst);

		postLogWithTo(req, fromLocator, toLocator, "PUT_AWAY", req.getQty(), srcBefore, src.getQtyOnHand(), accountId);

		try {
			String fromSubCode = subInvRepo.findById(req.getSubinventoryId()).map(InvSubinventory::getSubinventoryCode)
					.orElse("DEFAULT");
			String toSubCode = subInvRepo
					.findById(req.getToSubinventoryId() != null ? req.getToSubinventoryId() : req.getSubinventoryId())
					.map(InvSubinventory::getSubinventoryCode).orElse("DEFAULT");
			String itemCode = req.getItemCode() != null ? req.getItemCode() : "SKU-" + req.getItemId();

			updateActiveLedger(accountId, req.getItemId(), itemCode, req.getBatchId(), -req.getQty(), fromSubCode,
					"PUTAWAY_OUT", req.getReferenceNo());
			updateActiveLedger(accountId, req.getItemId(), itemCode, req.getBatchId(), req.getQty(), toSubCode,
					"PUTAWAY_IN", req.getReferenceNo());
		} catch (Exception e) {
			System.err.println("[LocatorTxn] Failed to update physical inventory ledger: " + e.getMessage());
		}

		return Map.of("source", src, "destination", dst);
	}

	private void updateActiveLedger(Long orgId, Long skuId, String skuCode, String batchId, Double qty, String subCode,
			String type, String referenceNo) {
		String batch = batchId != null ? batchId : "DEFAULT";
		Optional<Inventory_t> existing = inventoryRepo.findByOrgIdAndItemIdAndBatchIdAndAccountId(orgId, skuId, batch,
				orgId);
		Inventory_t inv;
		if (existing.isPresent()) {
			inv = existing.get();
			inv.setQty(inv.getQty() + qty);
		} else {
			inv = new Inventory_t();
			inv.setOrgId(orgId);
			inv.setItemId(skuId);
			inv.setItemName(skuCode);
			inv.setItemCode(skuCode);
			inv.setBatchId(batch);
			inv.setQty(qty);
			inv.setReservedQty(0.0);
			inv.setWarehouseLocation(subCode);
			inv.setAccountId(orgId);
		}
		Inventory_t saved = inventoryRepo.save(inv);

		StockLedger_t ledger = new StockLedger_t();
		ledger.setOrgId(orgId);
		ledger.setItemId(skuId);
		ledger.setItemName(skuCode);
		ledger.setBatchId(batch);
		ledger.setTransactionType(type);
		if (qty >= 0) {
			ledger.setQtyIn(qty);
			ledger.setQtyOut(0.0);
		} else {
			ledger.setQtyIn(0.0);
			ledger.setQtyOut(-qty);
		}
		ledger.setBalanceQty(saved.getQty());
		ledger.setReferenceId(referenceNo);
		ledger.setAccountId(orgId);
		ledgerRepo.save(ledger);
	}

	@Transactional
	public Map<String, InvOnhandLocatorBalance> moveOrder(LocatorTransactionRequest req) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (req.getToLocatorId() == null)
			throw new RuntimeException("toLocatorId is required for MOVE_ORDER");
		validateRequest(req, false);

		LocatorMaster fromLoc = locatorMasterService.validateAndResolveLocator(req.getSubinventoryId(),
				req.getLocatorId(), accountId);
		LocatorMaster toLoc = locatorMasterService.validateAndResolveLocator(req.getSubinventoryId(),
				req.getToLocatorId(), accountId);

		InvOnhandLocatorBalance src = findBalance(req.getOrgId(), req.getSubinventoryId(), req.getLocatorId(),
				req.getItemId(), req.getBatchId(), accountId);
		checkSufficientStock(src, req.getQty());

		double srcBefore = src.getQtyOnHand();
		src.setQtyOnHand(srcBefore - req.getQty());
		src.setLastTxnAt(LocalDateTime.now());
		balanceRepo.save(src);

		InvOnhandLocatorBalance dst = getOrCreateBalance(
				buildReqForLocator(req, req.getSubinventoryId(), req.getToLocatorId(), toLoc), toLoc, accountId);
		double dstBefore = dst.getQtyOnHand();
		dst.setQtyOnHand(dstBefore + req.getQty());
		dst.setLastTxnAt(LocalDateTime.now());
		balanceRepo.save(dst);

		postLogWithTo(req, fromLoc, toLoc, "MOVE_ORDER", req.getQty(), srcBefore, src.getQtyOnHand(), accountId);
		return Map.of("source", src, "destination", dst);
	}

	@Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
	public Map<String, InvOnhandLocatorBalance> subinventoryTransfer(LocatorTransactionRequest req) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (req.getToSubinventoryId() == null || req.getToLocatorId() == null || req.getSubinventoryId() == null
				|| req.getLocatorId() == null)
			return Collections.emptyMap();
		validateRequest(req, false);

		LocatorMaster fromLoc = locatorMasterService.validateAndResolveLocator(req.getSubinventoryId(),
				req.getLocatorId(), accountId);
		LocatorMaster toLoc = locatorMasterService.validateAndResolveLocator(req.getToSubinventoryId(),
				req.getToLocatorId(), accountId);

		InvOnhandLocatorBalance src = getOrCreateBalance(
				buildReqForLocator(req, req.getSubinventoryId(), req.getLocatorId(), fromLoc), fromLoc, accountId);

		double srcBefore = src.getQtyOnHand();

		checkSufficientStock(src, req.getQty());

		src.setQtyOnHand(Math.max(0.0, srcBefore - req.getQty()));
		src.setLastTxnAt(LocalDateTime.now());
		balanceRepo.save(src);

		InvOnhandLocatorBalance dst = getOrCreateBalance(
				buildReqForLocator(req, req.getToSubinventoryId(), req.getToLocatorId(), toLoc), toLoc, accountId);
		double dstBefore = dst.getQtyOnHand();
		dst.setQtyOnHand(dstBefore + req.getQty());
		dst.setLastTxnAt(LocalDateTime.now());
		balanceRepo.save(dst);

		postLogWithTo(req, fromLoc, toLoc, "SUBINV_TRANSFER", req.getQty(), srcBefore, src.getQtyOnHand(), accountId);
		return Map.of("source", src, "destination", dst);
	}

	@Transactional
	public InvOnhandLocatorBalance materialIssue(LocatorTransactionRequest req) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		validateRequest(req, false);

		LocatorMaster locator = locatorMasterService.validateAndResolveLocator(req.getSubinventoryId(),
				req.getLocatorId(), accountId);

		InvOnhandLocatorBalance balance = findBalance(req.getOrgId(), req.getSubinventoryId(), req.getLocatorId(),
				req.getItemId(), req.getBatchId(), accountId);
		checkSufficientStock(balance, req.getQty());

		double before = balance.getQtyOnHand();
		balance.setQtyOnHand(before - req.getQty());
		balance.setLastTxnAt(LocalDateTime.now());
		balance = balanceRepo.save(balance);

		postLog(req, locator, "MATERIAL_ISSUE", req.getQty(), before, balance.getQtyOnHand(), accountId);
		return balance;
	}

	@Transactional
	public InvOnhandLocatorBalance materialReceipt(LocatorTransactionRequest req) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		validateRequest(req, false);

		LocatorMaster locator = locatorMasterService.validateAndResolveLocator(req.getSubinventoryId(),
				req.getLocatorId(), accountId);

		InvOnhandLocatorBalance balance = getOrCreateBalance(req, locator, accountId);
		double before = balance.getQtyOnHand();
		balance.setQtyOnHand(before + req.getQty());
		balance.setLastTxnAt(LocalDateTime.now());
		balance = balanceRepo.save(balance);

		postLog(req, locator, "MATERIAL_RECEIPT", req.getQty(), before, balance.getQtyOnHand(), accountId);
		return balance;
	}

	@Transactional
	public InvOnhandLocatorBalance adjustmentIn(LocatorTransactionRequest req) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		validateRequest(req, false);

		LocatorMaster locator = locatorMasterService.validateAndResolveLocator(req.getSubinventoryId(),
				req.getLocatorId(), accountId);

		InvOnhandLocatorBalance balance = getOrCreateBalance(req, locator, accountId);
		double before = balance.getQtyOnHand();
		balance.setQtyOnHand(before + req.getQty());
		balance.setLastTxnAt(LocalDateTime.now());
		balance = balanceRepo.save(balance);

		postLog(req, locator, "ADJUSTMENT_IN", req.getQty(), before, balance.getQtyOnHand(), accountId);
		return balance;
	}

	@Transactional
	public InvOnhandLocatorBalance adjustmentOut(LocatorTransactionRequest req) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		validateRequest(req, false);

		LocatorMaster locator = locatorMasterService.validateAndResolveLocator(req.getSubinventoryId(),
				req.getLocatorId(), accountId);

		InvOnhandLocatorBalance balance = findBalance(req.getOrgId(), req.getSubinventoryId(), req.getLocatorId(),
				req.getItemId(), req.getBatchId(), accountId);
		checkSufficientStock(balance, req.getQty());

		double before = balance.getQtyOnHand();
		balance.setQtyOnHand(before - req.getQty());
		balance.setLastTxnAt(LocalDateTime.now());
		balance = balanceRepo.save(balance);

		postLog(req, locator, "ADJUSTMENT_OUT", req.getQty(), before, balance.getQtyOnHand(), accountId);
		return balance;
	}

	private void validateRequest(LocatorTransactionRequest req, boolean skipQty) {
		if (req.getOrgId() == null || req.getOrgId().isBlank())
			throw new RuntimeException("orgId is required");
		if (req.getSubinventoryId() == null)
			throw new RuntimeException("subinventoryId is required");
		if (req.getItemId() == null)
			throw new RuntimeException("itemId is required");
		if (!skipQty && (req.getQty() == null || req.getQty() <= 0))
			throw new RuntimeException("qty must be a positive number");
	}

	private void checkSufficientStock(InvOnhandLocatorBalance balance, double required) {
		double available = balance.getQtyOnHand() - (balance.getQtyReserved() != null ? balance.getQtyReserved() : 0)
				- (balance.getQtyBlocked() != null ? balance.getQtyBlocked() : 0);
		if (available < required)
			throw new RuntimeException("Insufficient stock at locator '" + balance.getLocatorCode() + "'. Available: "
					+ available + ", Requested: " + required);
	}

	private InvOnhandLocatorBalance findBalance(String orgId, Integer subinventoryId, Integer locatorId, Long itemId,
			String batchId, Long accountId) {
		return balanceRepo
				.findByOrgIdAndSubinventoryIdAndLocatorIdAndItemIdAndBatchIdAndAccountId(orgId, subinventoryId,
						locatorId, itemId, batchId != null ? batchId : "", accountId)
				.orElseThrow(() -> new RuntimeException("No stock found at this locator for the given item/batch."));
	}

	private InvOnhandLocatorBalance getOrCreateBalance(LocatorTransactionRequest req, LocatorMaster locator,
			Long accountId) {
		String batchId = req.getBatchId() != null ? req.getBatchId() : "";
		Integer locatorId = locator != null ? locator.getId() : null;
		String locatorCode = locator != null ? locator.getLocatorCode() : null;

		return balanceRepo.findByOrgIdAndSubinventoryIdAndLocatorIdAndItemIdAndBatchIdAndAccountId(req.getOrgId(),
				req.getSubinventoryId(), locatorId, req.getItemId(), batchId, accountId).orElseGet(() -> {
					InvOnhandLocatorBalance b = new InvOnhandLocatorBalance();
					b.setOrgId(req.getOrgId());
					b.setSubinventoryId(req.getSubinventoryId());
					b.setLocatorId(locatorId);
					b.setLocatorCode(locatorCode);
					b.setItemId(req.getItemId());
					b.setItemCode(req.getItemCode());
					b.setItemName(req.getItemName());
					b.setProductMasterId(req.getProductMasterId());
					b.setBatchId(batchId);
					b.setSerialNo(req.getSerialNo());
					b.setUom(req.getUom());
					b.setUnitCost(req.getUnitCost());
					b.setQtyOnHand(0.0);
					b.setQtyReserved(0.0);
					b.setQtyBlocked(0.0);
					b.setAccountId(accountId);
					return b;
				});
	}

	private LocatorTransactionRequest buildReqForLocator(LocatorTransactionRequest base, Integer subInvId,
			Integer locId, LocatorMaster loc) {
		LocatorTransactionRequest r = new LocatorTransactionRequest();
		r.setOrgId(base.getOrgId());
		r.setSubinventoryId(subInvId);
		r.setLocatorId(locId);
		r.setItemId(base.getItemId());
		r.setItemCode(base.getItemCode());
		r.setItemName(base.getItemName());
		r.setProductMasterId(base.getProductMasterId());
		r.setBatchId(base.getBatchId());
		r.setSerialNo(base.getSerialNo());
		r.setUom(base.getUom());
		r.setUnitCost(base.getUnitCost());
		return r;
	}

	private void postLog(LocatorTransactionRequest req, LocatorMaster locator, String txnType, double qty,
			double before, double after, Long accountId) {
		LocatorTransactionLog log = buildBaseLog(req, locator, txnType, qty, before, after, accountId);
		Long userId = currentUserId();
		log.setCreatedBy(userId);
		log.setUpdatedBy(userId);
		txnLogRepo.save(log);
	}

	private void postLogWithTo(LocatorTransactionRequest req, LocatorMaster fromLoc, LocatorMaster toLoc,
			String txnType, double qty, double before, double after, Long accountId) {
		LocatorTransactionLog log = buildBaseLog(req, fromLoc, txnType, qty, before, after, accountId);
		if (toLoc != null) {
			log.setToLocatorId(toLoc.getId());
			log.setToLocatorCode(toLoc.getLocatorCode());
		}
		Long userId = currentUserId();
		log.setCreatedBy(userId);
		log.setUpdatedBy(userId);
		txnLogRepo.save(log);
	}

	private LocatorTransactionLog buildBaseLog(LocatorTransactionRequest req, LocatorMaster locator, String txnType,
			double qty, double before, double after, Long accountId) {
		LocatorTransactionLog log = new LocatorTransactionLog();
		log.setOrgId(req.getOrgId());
		log.setSubinventoryId(req.getSubinventoryId());
		log.setLocatorId(locator != null ? locator.getId() : null);
		log.setLocatorCode(locator != null ? locator.getLocatorCode() : null);
		log.setItemId(req.getItemId());
		log.setItemCode(req.getItemCode());
		log.setItemName(req.getItemName());
		log.setBatchId(req.getBatchId());
		log.setSerialNo(req.getSerialNo());
		log.setTxnType(txnType);
		log.setTxnQty(qty);
		log.setQtyBefore(before);
		log.setQtyAfter(after);
		log.setUom(req.getUom());
		log.setUnitCost(req.getUnitCost());
		log.setReferenceNo(req.getReferenceNo());
		log.setRemarks(req.getRemarks());
		log.setTxnDate(LocalDateTime.now());
		log.setAccountId(accountId);
		return log;
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}