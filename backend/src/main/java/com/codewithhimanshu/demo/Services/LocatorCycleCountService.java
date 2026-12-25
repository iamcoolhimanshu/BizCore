package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.DTO.LocatorTransactionRequest;
import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LocatorCycleCountService {

	private final LocatorCycleCountRepository cycleRepo;
	private final InvOnhandLocatorBalanceRepository balanceRepo;
	private final LocatorMasterRepository locatorRepo;
	private final LocatorTransactionService txnService;
	private final AppUserServiceImpl appUserService;

	public List<LocatorCycleCount> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return cycleRepo.findByStatus("OPEN");
		}
		return cycleRepo.findByStatusAndAccountId("OPEN", accountId);
	}

	public List<LocatorCycleCount> getBySubinventory(Integer subinventoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return cycleRepo.findBySubinventoryId(subinventoryId);
		}
		return cycleRepo.findBySubinventoryIdAndAccountId(subinventoryId, accountId);
	}

	public List<LocatorCycleCount> getByOrg(String orgId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return cycleRepo.findByOrgId(orgId);
		}
		return cycleRepo.findByOrgIdAndAccountId(orgId, accountId);
	}

	public LocatorCycleCount getById(Long id) {
		return cycleRepo.findById(id).orElseThrow(() -> new RuntimeException("Cycle count not found: " + id));
	}

	/**
	 * Step 1: Create / open a cycle count (auto-fills book quantity from balance)
	 */
	@Transactional
	public LocatorCycleCount openCount(LocatorCycleCount count) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			count.setAccountId(accountId);
		count.setStatus("OPEN");

		// Fill book qty from balance
		String batchId = count.getBatchId() != null ? count.getBatchId() : "";
		balanceRepo
				.findByOrgIdAndSubinventoryIdAndLocatorIdAndItemIdAndBatchIdAndAccountId(count.getOrgId(),
						count.getSubinventoryId(), count.getLocatorId(), count.getItemId(), batchId, accountId)
				.ifPresent(b -> count.setBookQty(b.getQtyOnHand()));

		if (count.getBookQty() == null)
			count.setBookQty(0.0);
		return cycleRepo.save(count);
	}

	/** Step 2: Submit physical count */
	@Transactional
	public LocatorCycleCount submitCount(Long id, Double physicalQty, String remarks) {
		LocatorCycleCount count = getById(id);
		if (!"OPEN".equals(count.getStatus()))
			throw new RuntimeException("Only OPEN cycle counts can be submitted");

		Long accountId = appUserService.getLoggedInUserAccountId();
		count.setPhysicalQty(physicalQty);
		count.setRemarks(remarks);
		count.setCountedBy(accountId);
		count.setStatus("SUBMITTED");
		return cycleRepo.save(count);
	}

	/** Step 3a: Approve and post stock adjustment */
	@Transactional
	public LocatorCycleCount approveCount(Long id, String remarks) {
		LocatorCycleCount count = getById(id);
		if (!"SUBMITTED".equals(count.getStatus()))
			throw new RuntimeException("Only SUBMITTED cycle counts can be approved");

		Long accountId = appUserService.getLoggedInUserAccountId();
		double variance = count.getPhysicalQty() - count.getBookQty();

		if (Math.abs(variance) > 0.00001) {
			LocatorMaster locator = locatorRepo.findById(count.getLocatorId())
					.orElseThrow(() -> new RuntimeException("Locator not found"));

			LocatorTransactionRequest req = new LocatorTransactionRequest();
			req.setOrgId(count.getOrgId());
			req.setSubinventoryId(count.getSubinventoryId());
			req.setLocatorId(count.getLocatorId());
			req.setItemId(count.getItemId());
			req.setItemCode(count.getItemCode());
			req.setItemName(count.getItemName());
			req.setBatchId(count.getBatchId());
			req.setQty(Math.abs(variance));
			req.setReferenceNo("CYCLE-COUNT-" + id);
			req.setRemarks(remarks != null ? remarks : "Cycle count approval");

			if (variance > 0) {
				txnService.adjustmentIn(req);
			} else {
				txnService.adjustmentOut(req);
			}
		}

		count.setStatus("APPROVED");
		count.setApprovedBy(accountId);
		count.setApprovedAt(LocalDateTime.now());
		if (remarks != null)
			count.setRemarks(remarks);
		return cycleRepo.save(count);
	}

	/** Step 3b: Reject the count */
	@Transactional
	public LocatorCycleCount rejectCount(Long id, String remarks) {
		LocatorCycleCount count = getById(id);
		if (!"SUBMITTED".equals(count.getStatus()))
			throw new RuntimeException("Only SUBMITTED cycle counts can be rejected");

		Long accountId = appUserService.getLoggedInUserAccountId();
		count.setStatus("REJECTED");
		count.setApprovedBy(accountId);
		count.setApprovedAt(LocalDateTime.now());
		count.setRemarks(remarks);
		return cycleRepo.save(count);
	}
}