package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.DTO.LocatorStockSummaryDTO;
import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LocatorStockInquiryService {

	private final InvOnhandLocatorBalanceRepository balanceRepo;
	private final LocatorMasterRepository locatorRepo;
	private final LocatorTransactionLogRepository txnLogRepo;
	private final InvSubinventoryRepository subInvRepo;
	private final AppUserServiceImpl appUserService;

	// ─── Locator-wise stock ───────────────────────────────────────────────────

	public List<InvOnhandLocatorBalance> getStockByLocator(Integer locatorId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return balanceRepo.findByLocatorIdAndAccountId(locatorId, accountId);
	}

	public List<InvOnhandLocatorBalance> getStockBySubinventory(Integer subinventoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return balanceRepo.findBySubinventoryIdAndAccountId(subinventoryId, accountId);
	}

	public List<InvOnhandLocatorBalance> getStockByOrg(String orgId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return balanceRepo.findByOrgIdAndAccountId(orgId, accountId);
	}

	public List<InvOnhandLocatorBalance> getStockByItem(Long itemId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return balanceRepo.findByItemIdAndAccountId(itemId, accountId);
	}

	public Double getTotalOnhandByItemAndOrg(Long itemId, String orgId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Double total = balanceRepo.getTotalOnhandByItemAndOrg(itemId, orgId, accountId);
		return total != null ? total : 0.0;
	}

	// ─── Stock Summary DTO ────────────────────────────────────────────────────

	public List<LocatorStockSummaryDTO> getStockSummaryBySubinventory(Integer subinventoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		List<InvOnhandLocatorBalance> balances = balanceRepo.findBySubinventoryIdAndAccountId(subinventoryId,
				accountId);

		// Enrich with subinventory code
		String subCode = subInvRepo.findById(subinventoryId).map(InvSubinventory::getSubinventoryCode).orElse("");

		return balances.stream()
				.map(b -> new LocatorStockSummaryDTO(b.getLocatorId(), b.getLocatorCode(), b.getSubinventoryId(),
						subCode, b.getOrgId(), b.getItemId(), b.getItemCode(), b.getItemName(), b.getBatchId(),
						b.getQtyOnHand(), b.getQtyReserved(), b.getQtyBlocked(), b.getQtyAvailable(), b.getUom(),
						b.getStatus()))
				.collect(Collectors.toList());
	}

	// ─── Empty Locators Report ────────────────────────────────────────────────

	public List<LocatorMaster> getEmptyLocators(Integer subinventoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return locatorRepo.findEmptyLocators(subinventoryId, accountId);
	}

	// ─── Locator Utilization ──────────────────────────────────────────────────

	/**
	 * Returns a map with: totalLocators, occupiedLocators, emptyLocators,
	 * utilizationPct
	 */
	public Map<String, Object> getLocatorUtilization(Integer subinventoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();

		long total = locatorRepo.findBySubinventoryIdAndStatusAndAccountId(subinventoryId, "ACTIVE", accountId).size();
		long occupied = balanceRepo.findOccupiedLocators(subinventoryId, accountId).stream()
				.map(InvOnhandLocatorBalance::getLocatorId).distinct().count();
		long empty = Math.max(0, total - occupied);
		double pct = total > 0 ? (occupied * 100.0 / total) : 0;

		Map<String, Object> result = new LinkedHashMap<>();
		result.put("subinventoryId", subinventoryId);
		result.put("totalLocators", total);
		result.put("occupiedLocators", occupied);
		result.put("emptyLocators", empty);
		result.put("utilizationPct", Math.round(pct * 100.0) / 100.0);
		return result;
	}

	// ─── Transaction History ──────────────────────────────────────────────────

	public List<LocatorTransactionLog> getTxnByLocator(Integer locatorId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return txnLogRepo.findByLocatorIdAndAccountIdOrderByTxnDateDesc(locatorId, accountId);
	}

	public List<LocatorTransactionLog> getTxnByItem(Long itemId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return txnLogRepo.findByItemIdAndAccountIdOrderByTxnDateDesc(itemId, accountId);
	}

	public List<LocatorTransactionLog> getTxnByReference(String referenceNo) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return txnLogRepo.findByReferenceNoAndAccountId(referenceNo, accountId);
	}

	public List<LocatorTransactionLog> getTxnByOrgAndDateRange(String orgId, LocalDateTime from, LocalDateTime to) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return txnLogRepo.findByOrgAndDateRange(orgId, from, to, accountId);
	}
}