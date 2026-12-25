package com.codewithhimanshu.Fees.service;

import com.codewithhimanshu.Fees.entity.*;
import com.codewithhimanshu.Fees.repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class FeeStructureService {

	@Autowired
	private FeeStructure_Repository structureRepo;
	@Autowired
	private FeeStructureDealer_Repository structureDealerRepo;
	@Autowired
	private FeeType_Repository feeTypeRepo;
	@Autowired
	private AppUserServiceImpl appUserService;

	// ─── Fee Structures ───────────────────────────────────────────────────────

	public List<FeeStructure_t> getAllStructures() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return structureRepo.findAll();
		return structureRepo.findByAccountId(accountId);
	}

	public List<FeeStructure_t> getActiveStructures() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return structureRepo.findAll();
		return structureRepo.findByAccountIdAndIsActiveTrue(accountId);
	}

	public FeeStructure_t getStructureById(Long id) {
		return structureRepo.findById(id).orElse(null);
	}

	@Transactional
	public FeeStructure_t createStructure(FeeStructure_t structure) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			structure.setAccountId(accountId);
		structure.setId(null);

		// Denormalise feeTypeName
		if (structure.getFeeTypeId() != null) {
			feeTypeRepo.findById(structure.getFeeTypeId()).ifPresent(ft -> structure.setFeeTypeName(ft.getFeeName()));
		}
		return structureRepo.save(structure);
	}

	@Transactional
	public FeeStructure_t updateStructure(Long id, FeeStructure_t updated) {
		FeeStructure_t existing = structureRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Fee structure not found: " + id));

		existing.setStructureName(updated.getStructureName());
		existing.setStructureCode(updated.getStructureCode());
		existing.setFeeTypeId(updated.getFeeTypeId());
		existing.setBillingCycle(updated.getBillingCycle());
		existing.setBillingDay(updated.getBillingDay());
		existing.setDueDays(updated.getDueDays());
		existing.setIsAutoGenerate(updated.getIsAutoGenerate());
		existing.setEffectiveFrom(updated.getEffectiveFrom());
		existing.setEffectiveTo(updated.getEffectiveTo());
		existing.setDescription(updated.getDescription());
		existing.setIsActive(updated.getIsActive());

		if (updated.getFeeTypeId() != null) {
			feeTypeRepo.findById(updated.getFeeTypeId()).ifPresent(ft -> existing.setFeeTypeName(ft.getFeeName()));
		}
		return structureRepo.save(existing);
	}

	public void deleteStructure(Long id) {
		structureRepo.deleteById(id);
	}

	// ─── Dealer Attachments ───────────────────────────────────────────────────

	public List<FeeStructureDealer_t> getAllAttachments() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return structureDealerRepo.findAll();
		return structureDealerRepo.findByAccountId(accountId);
	}

	public List<FeeStructureDealer_t> getAttachmentsByDealer(Long dealerId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return structureDealerRepo.findByDealerIdAndAccountId(dealerId, 0L);
		return structureDealerRepo.findByDealerIdAndAccountId(dealerId, accountId);
	}

	public List<FeeStructureDealer_t> getAttachmentsByStructure(Long structureId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return structureDealerRepo.findByFeeStructureIdAndAccountId(structureId, 0L);
		return structureDealerRepo.findByFeeStructureIdAndAccountId(structureId, accountId);
	}

	@Transactional
	public FeeStructureDealer_t attachDealerToStructure(FeeStructureDealer_t attachment) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			attachment.setAccountId(accountId);
		attachment.setId(null);

		// Check for duplicate active attachment
		if (accountId != null && structureDealerRepo.existsByFeeStructureIdAndDealerIdAndAccountId(
				attachment.getFeeStructureId(), attachment.getDealerId(), accountId)) {
			throw new RuntimeException("This dealer is already attached to this structure");
		}

		// Denormalise structure name
		if (attachment.getFeeStructureId() != null) {
			structureRepo.findById(attachment.getFeeStructureId())
					.ifPresent(s -> attachment.setFeeStructureName(s.getStructureName()));
		}
		return structureDealerRepo.save(attachment);
	}

	@Transactional
	public FeeStructureDealer_t updateAttachment(Long id, FeeStructureDealer_t updated) {
		FeeStructureDealer_t existing = structureDealerRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Attachment not found: " + id));
		existing.setCustomAmount(updated.getCustomAmount());
		existing.setEffectiveFrom(updated.getEffectiveFrom());
		existing.setEffectiveTo(updated.getEffectiveTo());
		existing.setIsActive(updated.getIsActive());
		return structureDealerRepo.save(existing);
	}

	public void detachDealer(Long attachmentId) {
		structureDealerRepo.deleteById(attachmentId);
	}

	/**
	 * Compute the billing period key for a given cycle and reference date. Used by
	 * the scheduler to check lastBilledPeriod.
	 */
	public static String computePeriodKey(String billingCycle, LocalDate date) {
		DateTimeFormatter ym = DateTimeFormatter.ofPattern("yyyy-MM");
		switch (billingCycle) {
		case "MONTHLY":
			return date.format(ym);
		case "QUARTERLY":
			return date.getYear() + "-Q" + ((date.getMonthValue() - 1) / 3 + 1);
		case "HALF_YEARLY":
			return date.getYear() + "-H" + (date.getMonthValue() <= 6 ? 1 : 2);
		case "ANNUALLY":
			return String.valueOf(date.getYear());
		default:
			return date.format(ym);
		}
	}

	/**
	 * Returns the start and end dates of the current billing period for a cycle.
	 */
	public static LocalDate[] computePeriodDates(String billingCycle, LocalDate today) {
		int m = today.getMonthValue();
		int y = today.getYear();
		switch (billingCycle) {
		case "MONTHLY":
			return new LocalDate[] { LocalDate.of(y, m, 1), LocalDate.of(y, m, today.lengthOfMonth()) };
		case "QUARTERLY": {
			int qStart = ((m - 1) / 3) * 3 + 1;
			LocalDate from = LocalDate.of(y, qStart, 1);
			LocalDate to = from.plusMonths(3).minusDays(1);
			return new LocalDate[] { from, to };
		}
		case "HALF_YEARLY": {
			LocalDate from = m <= 6 ? LocalDate.of(y, 1, 1) : LocalDate.of(y, 7, 1);
			LocalDate to = from.plusMonths(6).minusDays(1);
			return new LocalDate[] { from, to };
		}
		case "ANNUALLY":
			return new LocalDate[] { LocalDate.of(y, 1, 1), LocalDate.of(y, 12, 31) };
		default:
			return new LocalDate[] { today, today };
		}
	}
}