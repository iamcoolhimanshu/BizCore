package com.codewithhimanshu.manufacturing.service;

import com.codewithhimanshu.manufacturing.entity.MfgType;
import com.codewithhimanshu.manufacturing.repository.MfgTypeRepository;
import com.codewithhimanshu.users.entity.Sys_Accounts;
import com.codewithhimanshu.users.repository.SysAccountRepo;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.PostConstruct;
import java.util.List;

@Slf4j
@Service
public class MfgTypeServiceImpl implements MfgTypeService {

	@Autowired
	private MfgTypeRepository mfgTypeRepository;

	@Autowired
	private SysAccountRepo sysAccountRepo;

	@PostConstruct
	@Override
	public void initDefaultMfgTypes() {
		try {
			seedDefaultType("DISCRETE", "Discrete",
					"Discrete manufacturing: distinct items, assemblies and serial components (e.g., electronics, automotive, machinery)");
			seedDefaultType("PROCESS", "Process",
					"Process manufacturing: formula and recipe-based production (e.g., chemicals, food & beverage, pharmaceuticals)");
			seedDefaultType("PROJECT", "Project",
					"Project manufacturing: custom engineer-to-order, fabrication, construction and contract manufacturing");

			migrateExistingAccounts();
		} catch (Exception e) {
			log.error("Error during MFG Type master initialization: {}", e.getMessage());
		}
	}

	private void seedDefaultType(String code, String name, String desc) {
		if (!mfgTypeRepository.findByMfgTypeCodeIgnoreCase(code).isPresent()) {
			MfgType mfg = new MfgType();
			mfg.setMfgTypeCode(code.toUpperCase());
			mfg.setMfgTypeName(name);
			mfg.setDescription(desc);
			mfg.setStatus("Active");
			mfg.setIsActive(true);
			mfgTypeRepository.save(mfg);
			log.info("Seeded default MFG Type: {} ({})", name, code);
		}
	}

	private void migrateExistingAccounts() {
		try {
			List<Sys_Accounts> unlinkedAccounts = sysAccountRepo.findByMfgTypeIdIsNullAndMfgTypeIsNotNull();
			if (unlinkedAccounts != null && !unlinkedAccounts.isEmpty()) {
				for (Sys_Accounts acc : unlinkedAccounts) {
					String typeStr = acc.getMfgType();
					if (typeStr != null && !typeStr.trim().isEmpty()) {
						mfgTypeRepository.findByMfgTypeCodeIgnoreCase(typeStr.trim())
								.or(() -> mfgTypeRepository.findByMfgTypeNameIgnoreCase(typeStr.trim()))
								.ifPresent(mfg -> {
									acc.setMfgTypeId(mfg.getId());
									acc.setMfgType(mfg.getMfgTypeName());
									sysAccountRepo.save(acc);
									log.info("Migrated Account ID {} to MFG Type '{}' (ID: {})",
											acc.getAccount_id(), mfg.getMfgTypeName(), mfg.getId());
								});
					}
				}
			}
		} catch (Exception e) {
			log.warn("Account MFG Type migration skipped/deferred: {}", e.getMessage());
		}
	}

	@Override
	public List<MfgType> getAllMfgTypes(String search) {
		if (search != null && !search.trim().isEmpty()) {
			return mfgTypeRepository.searchMfgTypes(search.trim());
		}
		return mfgTypeRepository.findAllByOrderByCreatedAtDesc();
	}

	@Override
	public List<MfgType> getActiveMfgTypes() {
		return mfgTypeRepository.findByIsActiveTrueOrderByMfgTypeNameAsc();
	}

	@Override
	public MfgType getMfgTypeById(Long id) {
		return mfgTypeRepository.findById(id)
				.orElseThrow(() -> new IllegalArgumentException("MFG Type not found with ID: " + id));
	}

	@Override
	@Transactional
	public MfgType createMfgType(MfgType mfgType) {
		if (mfgType == null) {
			throw new IllegalArgumentException("MFG Type data is required");
		}
		if (mfgType.getMfgTypeCode() == null || mfgType.getMfgTypeCode().trim().isEmpty()) {
			throw new IllegalArgumentException("MFG Type Code is required");
		}
		if (mfgType.getMfgTypeName() == null || mfgType.getMfgTypeName().trim().isEmpty()) {
			throw new IllegalArgumentException("MFG Type Name is required");
		}

		String cleanCode = mfgType.getMfgTypeCode().trim().toUpperCase().replaceAll("\\s+", "_");
		String cleanName = mfgType.getMfgTypeName().trim();

		if (mfgTypeRepository.existsByMfgTypeCodeIgnoreCase(cleanCode)) {
			throw new IllegalArgumentException("MFG Type Code '" + cleanCode + "' already exists");
		}
		if (mfgTypeRepository.existsByMfgTypeNameIgnoreCase(cleanName)) {
			throw new IllegalArgumentException("MFG Type Name '" + cleanName + "' already exists");
		}

		mfgType.setMfgTypeCode(cleanCode);
		mfgType.setMfgTypeName(cleanName);
		if (mfgType.getDescription() != null) {
			mfgType.setDescription(mfgType.getDescription().trim());
		}

		if (mfgType.getIsActive() == null) {
			mfgType.setIsActive(true);
		}
		mfgType.setStatus(Boolean.TRUE.equals(mfgType.getIsActive()) ? "Active" : "Inactive");

		return mfgTypeRepository.save(mfgType);
	}

	@Override
	@Transactional
	public MfgType updateMfgType(Long id, MfgType updated) {
		MfgType existing = getMfgTypeById(id);

		if (updated.getMfgTypeCode() == null || updated.getMfgTypeCode().trim().isEmpty()) {
			throw new IllegalArgumentException("MFG Type Code is required");
		}
		if (updated.getMfgTypeName() == null || updated.getMfgTypeName().trim().isEmpty()) {
			throw new IllegalArgumentException("MFG Type Name is required");
		}

		String cleanCode = updated.getMfgTypeCode().trim().toUpperCase().replaceAll("\\s+", "_");
		String cleanName = updated.getMfgTypeName().trim();

		if (mfgTypeRepository.existsByMfgTypeCodeIgnoreCaseAndIdNot(cleanCode, id)) {
			throw new IllegalArgumentException("MFG Type Code '" + cleanCode + "' is already in use by another record");
		}
		if (mfgTypeRepository.existsByMfgTypeNameIgnoreCaseAndIdNot(cleanName, id)) {
			throw new IllegalArgumentException("MFG Type Name '" + cleanName + "' is already in use by another record");
		}

		existing.setMfgTypeCode(cleanCode);
		existing.setMfgTypeName(cleanName);
		existing.setDescription(updated.getDescription() != null ? updated.getDescription().trim() : null);

		if (updated.getIsActive() != null) {
			existing.setIsActive(updated.getIsActive());
			existing.setStatus(Boolean.TRUE.equals(updated.getIsActive()) ? "Active" : "Inactive");
		} else if (updated.getStatus() != null) {
			boolean active = "ACTIVE".equalsIgnoreCase(updated.getStatus().trim());
			existing.setIsActive(active);
			existing.setStatus(active ? "Active" : "Inactive");
		}

		return mfgTypeRepository.save(existing);
	}

	@Override
	@Transactional
	public MfgType toggleStatus(Long id) {
		MfgType existing = getMfgTypeById(id);
		boolean newActive = !Boolean.TRUE.equals(existing.getIsActive());
		existing.setIsActive(newActive);
		existing.setStatus(newActive ? "Active" : "Inactive");
		return mfgTypeRepository.save(existing);
	}

	@Override
	@Transactional
	public void deleteMfgType(Long id) {
		MfgType existing = getMfgTypeById(id);

		long refCountById = sysAccountRepo.countByMfgTypeId(id);
		long refCountByCode = sysAccountRepo.countByMfgTypeIgnoreCase(existing.getMfgTypeCode());
		long refCountByName = sysAccountRepo.countByMfgTypeIgnoreCase(existing.getMfgTypeName());
		long totalRefs = refCountById + refCountByCode + refCountByName;

		if (totalRefs > 0) {
			throw new IllegalStateException("Cannot delete MFG Type '" + existing.getMfgTypeName() +
					"' because it is currently assigned to " + totalRefs +
					" Organisation(s). Please deactivate it instead.");
		}

		mfgTypeRepository.delete(existing);
	}
}
