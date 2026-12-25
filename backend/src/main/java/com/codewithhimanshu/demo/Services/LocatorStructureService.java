package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class LocatorStructureService {

	private final LocatorStructureHdrRepository hdrRepo;
	private final LocatorStructureSegmentRepository segRepo;
	private final LocatorValueMasterRepository valRepo;
	private final AppUserServiceImpl appUserService;

	// ─────────────────────────────────────────────────────────────────────────
	// STRUCTURE HDR
	// ─────────────────────────────────────────────────────────────────────────

	public List<LocatorStructureHdr> getAllStructures() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? hdrRepo.findAll() : hdrRepo.findByAccountId(accountId);
	}

	public List<LocatorStructureHdr> getStructuresByOrg(String orgId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return hdrRepo.findByOrgIdAndAccountId(orgId, accountId);
	}

	public List<LocatorStructureHdr> getActiveStructuresByOrg(String orgId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return hdrRepo.findByOrgIdAndStatusAndAccountId(orgId, "ACTIVE", accountId);
	}

	public LocatorStructureHdr getStructureById(Integer id) {
		return hdrRepo.findById(id).orElseThrow(() -> new RuntimeException("Locator structure not found: " + id));
	}

	@Transactional
	public LocatorStructureHdr saveStructure(LocatorStructureHdr hdr) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			hdr.setAccountId(accountId);
		if (hdr.getStatus() == null)
			hdr.setStatus("ACTIVE");
		if (hdr.getSeparator() == null)
			hdr.setSeparator("-");
		if (hdr.getValidationMode() == null)
			hdr.setValidationMode("PREDEFINED");

		// Duplicate name check
		if (hdr.getId() == null) {
			hdrRepo.findByStructureNameAndOrgIdAndAccountId(hdr.getStructureName(), hdr.getOrgId(), accountId)
					.ifPresent(e -> {
						throw new RuntimeException(
								"Structure '" + hdr.getStructureName() + "' already exists for this org");
					});
		}
		Long userId = currentUserId();
		hdr.setCreatedBy(userId);
		hdr.setUpdatedBy(userId);
		return hdrRepo.save(hdr);
	}

	@Transactional
	public LocatorStructureHdr updateStructure(Integer id, LocatorStructureHdr updated) {
		LocatorStructureHdr existing = getStructureById(id);
		existing.setStructureName(updated.getStructureName());
		existing.setDescription(updated.getDescription());
		existing.setSeparator(updated.getSeparator());
		existing.setValidationMode(updated.getValidationMode());
		existing.setStatus(updated.getStatus());
		existing.setUpdatedBy(currentUserId());
		return hdrRepo.save(existing);
	}

	@Transactional
	public void deleteStructure(Integer id) {
		// cascade delete segments and values
		List<LocatorStructureSegment> segs = segRepo.findByStructureIdOrderBySegmentNoAsc(id);
		segs.forEach(s -> valRepo.deleteBySegmentId(s.getId()));
		segRepo.deleteByStructureId(id);
		hdrRepo.deleteById(id);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// SEGMENTS
	// ─────────────────────────────────────────────────────────────────────────

	public List<LocatorStructureSegment> getSegmentsByStructure(Integer structureId) {
		return segRepo.findByStructureIdOrderBySegmentNoAsc(structureId);
	}

	@Transactional
	public LocatorStructureSegment saveSegment(LocatorStructureSegment seg) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			seg.setAccountId(accountId);
		// Validate structure exists
		getStructureById(seg.getStructureId());
		// Duplicate segment_no check
		segRepo.findByStructureIdAndSegmentNo(seg.getStructureId(), seg.getSegmentNo()).ifPresent(e -> {
			if (!e.getId().equals(seg.getId()))
				throw new RuntimeException(
						"Segment number " + seg.getSegmentNo() + " already exists in this structure");
		});
		Long userId = currentUserId();
		seg.setCreatedBy(userId);
		seg.setUpdatedBy(userId);
		return segRepo.save(seg);
	}

	@Transactional
	public LocatorStructureSegment updateSegment(Integer id, LocatorStructureSegment updated) {
		LocatorStructureSegment existing = segRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Segment not found: " + id));
		existing.setSegmentNo(updated.getSegmentNo());
		existing.setSegmentName(updated.getSegmentName());
		existing.setSegmentLabel(updated.getSegmentLabel());
		existing.setValueType(updated.getValueType());
		existing.setMaxLength(updated.getMaxLength());
		existing.setIsMandatory(updated.getIsMandatory());
		existing.setEntryMode(updated.getEntryMode());
		existing.setLookupType(updated.getLookupType());
		existing.setIsFreefield(updated.getIsFreefield());
		existing.setUseCustomString(updated.getUseCustomString());
		existing.setCustomStringValues(updated.getCustomStringValues());
		existing.setUpdatedBy(currentUserId());
		return segRepo.save(existing);
	}

	@Transactional
	public void deleteSegment(Integer id) {
		valRepo.deleteBySegmentId(id);
		segRepo.deleteById(id);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// LOCATOR VALUES
	// ─────────────────────────────────────────────────────────────────────────

	public List<LocatorValueMaster> getValuesBySegment(Integer segmentId) {
		return valRepo.findBySegmentIdAndStatusOrderBySortOrderAsc(segmentId, "ACTIVE");
	}

	public List<LocatorValueMaster> getAllValuesByStructure(Integer structureId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return valRepo.findByStructureIdAndAccountId(structureId, accountId);
	}

	public List<LocatorValueMaster> getAllValues() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? valRepo.findAll() : valRepo.findByAccountId(accountId);
	}

	@Transactional
	public LocatorValueMaster saveValue(LocatorValueMaster val) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			val.setAccountId(accountId);
		if (val.getStatus() == null)
			val.setStatus("ACTIVE");
		if (val.getSegmentId() == null) {
			if (val.getStructureId() != null) {
				List<LocatorStructureSegment> segs = segRepo.findByStructureIdOrderBySegmentNoAsc(val.getStructureId());
				if (!segs.isEmpty() && segs.get(0).getId() != null) {
					val.setSegmentId(segs.get(0).getId());
				} else {
					val.setSegmentId(0);
				}
			} else {
				val.setSegmentId(0);
			}
		}
		// Duplicate check
		if (val.getId() == null && val.getSegmentId() != null) {
			valRepo.findBySegmentIdAndValueCodeAndAccountId(val.getSegmentId(), val.getValueCode(), accountId)
					.ifPresent(e -> {
						throw new RuntimeException(
								"Value '" + val.getValueCode() + "' already exists for segment " + val.getSegmentId());
					});
		}
		Long userId = currentUserId();
		val.setCreatedBy(userId);
		val.setUpdatedBy(userId);
		return valRepo.save(val);
	}

	@Transactional
	public LocatorValueMaster updateValue(Integer id, LocatorValueMaster updated) {
		LocatorValueMaster existing = valRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Locator value not found: " + id));
		existing.setValueCode(updated.getValueCode());
		existing.setValueDescription(updated.getValueDescription());
		existing.setSortOrder(updated.getSortOrder());
		existing.setStatus(updated.getStatus());
		existing.setSize(updated.getSize());
		existing.setCapacity(updated.getCapacity());
		existing.setIsActive(updated.getIsActive());
		existing.setUpdatedBy(currentUserId());
		return valRepo.save(existing);
	}

	@Transactional
	public void deleteValue(Integer id) {
		valRepo.deleteById(id);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}