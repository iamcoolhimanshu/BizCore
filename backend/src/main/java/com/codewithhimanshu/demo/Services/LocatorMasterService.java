package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LocatorMasterService {

	private final LocatorMasterRepository locatorRepo;
	private final LocatorStructureHdrRepository structureRepo;
	private final LocatorStructureSegmentRepository segRepo;
	private final InvSubinventoryRepository subInvRepo;
	private final AppUserServiceImpl appUserService;

	// ─────────────────────────────────────────────────────────────────────────
	// QUERIES
	// ─────────────────────────────────────────────────────────────────────────

	public List<LocatorMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? locatorRepo.findAll() : locatorRepo.findByAccountId(accountId);
	}

	public List<LocatorMaster> getBySubinventory(Integer subinventoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return locatorRepo.findBySubinventoryId(subinventoryId);
		return locatorRepo.findBySubinventoryIdAndAccountId(subinventoryId, accountId);
	}

	public List<LocatorMaster> getActiveBySubinventory(Integer subinventoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return locatorRepo.findBySubinventoryIdAndStatus(subinventoryId, "ACTIVE");
		return locatorRepo.findBySubinventoryIdAndStatusAndAccountId(subinventoryId, "ACTIVE", accountId);
	}

	public LocatorMaster getById(Integer id) {
		return locatorRepo.findById(id).orElseThrow(() -> new RuntimeException("Locator not found: " + id));
	}

	public List<LocatorMaster> getEmptyLocators(Integer subinventoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return locatorRepo.findEmptyLocatorsNoAccount(subinventoryId);
		return locatorRepo.findEmptyLocators(subinventoryId, accountId);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// SAVE / UPDATE / DELETE
	// ─────────────────────────────────────────────────────────────────────────

	@Transactional
	public LocatorMaster save(LocatorMaster locator) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			locator.setAccountId(accountId);
		if (locator.getStatus() == null)
			locator.setStatus("ACTIVE");
		if (locator.getIsDynamic() == null)
			locator.setIsDynamic(false);

		// Auto-generate locator code from segment values
		String code = buildLocatorCode(locator);
		locator.setLocatorCode(code);

		// Duplicate check
		if (locator.getId() == null) {
			locatorRepo.findBySubinventoryIdAndLocatorCodeAndAccountId(locator.getSubinventoryId(), code, accountId)
					.ifPresent(e -> {
						throw new RuntimeException("Locator '" + code + "' already exists in this subinventory");
					});
		}
		Long userId = currentUserId();
		locator.setCreatedBy(userId);
		locator.setUpdatedBy(userId);
		return locatorRepo.save(locator);
	}

	@Transactional
	public LocatorMaster update(Integer id, LocatorMaster updated) {
		LocatorMaster existing = getById(id);
		existing.setSeg1Value(updated.getSeg1Value());
		existing.setSeg2Value(updated.getSeg2Value());
		existing.setSeg3Value(updated.getSeg3Value());
		existing.setSeg4Value(updated.getSeg4Value());
		existing.setSeg5Value(updated.getSeg5Value());
		existing.setSeg6Value(updated.getSeg6Value());
		existing.setSeg7Value(updated.getSeg7Value());
		existing.setSeg8Value(updated.getSeg8Value());
		existing.setDescription(updated.getDescription());
		existing.setMaxCapacity(updated.getMaxCapacity());
		existing.setStatus(updated.getStatus());
		// Regenerate code
		existing.setLocatorCode(buildLocatorCode(existing));
		existing.setUpdatedBy(currentUserId());
		return locatorRepo.save(existing);
	}

	@Transactional
	public void deactivate(Integer id) {
		LocatorMaster loc = getById(id);
		loc.setStatus("INACTIVE");
		loc.setUpdatedBy(currentUserId());
		locatorRepo.save(loc);
	}

	@Transactional
	public void delete(Integer id) {
		locatorRepo.deleteById(id);
	}

	public String buildLocatorCode(LocatorMaster locator) {
		LocatorStructureHdr hdr = structureRepo.findById(locator.getStructureId())
				.orElseThrow(() -> new RuntimeException("Structure not found: " + locator.getStructureId()));
		String sep = hdr.getSeparator() != null ? hdr.getSeparator() : "-";

		List<String> parts = new ArrayList<>();
		addIfNotBlank(parts, locator.getSeg1Value());
		addIfNotBlank(parts, locator.getSeg2Value());
		addIfNotBlank(parts, locator.getSeg3Value());
		addIfNotBlank(parts, locator.getSeg4Value());
		addIfNotBlank(parts, locator.getSeg5Value());
		addIfNotBlank(parts, locator.getSeg6Value());
		addIfNotBlank(parts, locator.getSeg7Value());
		addIfNotBlank(parts, locator.getSeg8Value());

		if (parts.isEmpty())
			throw new RuntimeException("At least one segment value is required to generate a locator code");
		return String.join(sep, parts);
	}

	private void addIfNotBlank(List<String> list, String val) {
		if (val != null && !val.isBlank())
			list.add(val.trim());
	}

	public LocatorMaster validateAndResolveLocator(Integer subinventoryId, Integer locatorId, Long accountId) {
		InvSubinventory sub = subInvRepo.findById(subinventoryId)
				.orElseThrow(() -> new RuntimeException("Subinventory not found: " + subinventoryId));

		if (!Boolean.TRUE.equals(sub.getLocatorControlled())) {
			// Locator not required; return null to signal caller
			return null;
		}

		if (locatorId == null)
			throw new RuntimeException("Subinventory '" + sub.getSubinventoryCode()
					+ "' is locator-controlled. A valid locatorId is mandatory.");

		LocatorMaster loc = locatorRepo.findById(locatorId)
				.orElseThrow(() -> new RuntimeException("Locator not found: " + locatorId));

		// INACTIVE check
		if ("INACTIVE".equalsIgnoreCase(loc.getStatus()) || "BLOCKED".equalsIgnoreCase(loc.getStatus()))
			throw new RuntimeException("Locator '" + loc.getLocatorCode() + "' is " + loc.getStatus()
					+ " and cannot be used for transactions.");

		// Structure match check
		if (!loc.getStructureId().equals(sub.getLocatorStructureId()))
			throw new RuntimeException("Locator structure mismatch. Locator belongs to structure "
					+ loc.getStructureId() + " but subinventory expects structure " + sub.getLocatorStructureId());

		// Subinventory match
		if (!loc.getSubinventoryId().equals(subinventoryId))
			throw new RuntimeException(
					"Locator '" + loc.getLocatorCode() + "' does not belong to subinventory " + subinventoryId);

		return loc;
	}

	/**
	 * Finds or dynamically creates a locator given segment values. Called when
	 * subinventory.allowDynamicLocator = true.
	 */
	@Transactional
	public LocatorMaster findOrCreateDynamic(Integer subinventoryId, Integer structureId, String seg1, String seg2,
			String seg3, String seg4, String orgId, Long accountId) {
		// Build a temporary locator object to generate the code
		LocatorMaster tmp = new LocatorMaster();
		tmp.setStructureId(structureId);
		tmp.setSeg1Value(seg1);
		tmp.setSeg2Value(seg2);
		tmp.setSeg3Value(seg3);
		tmp.setSeg4Value(seg4);
		tmp.setSubinventoryId(subinventoryId);
		tmp.setOrgId(orgId);
		String code = buildLocatorCode(tmp);

		Optional<LocatorMaster> existing = locatorRepo.findBySubinventoryIdAndLocatorCodeAndAccountId(subinventoryId,
				code, accountId);
		if (existing.isPresent())
			return existing.get();

		tmp.setAccountId(accountId);
		tmp.setStatus("ACTIVE");
		tmp.setIsDynamic(true);
		tmp.setLocatorCode(code);
		Long userId = currentUserId();
		tmp.setCreatedBy(userId);
		tmp.setUpdatedBy(userId);
		return locatorRepo.save(tmp);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}