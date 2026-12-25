package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.InvSubinventory;
import com.codewithhimanshu.demo.Repository.InvSubinventoryRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InvSubinventoryService {

	private final InvSubinventoryRepository subInvRepo;
	private final AppUserServiceImpl appUserService;

	public List<InvSubinventory> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? subInvRepo.findAll() : subInvRepo.findByAccountId(accountId);
	}

	public List<InvSubinventory> getByOrg(String orgId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return subInvRepo.findByOrgIdAndAccountId(orgId, accountId);
	}

	public List<InvSubinventory> getByWarehouse(Integer warehouseId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return subInvRepo.findByWarehouseIdAndAccountId(warehouseId, accountId);
	}

	public List<InvSubinventory> getLocatorControlledByOrg(String orgId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return subInvRepo.findByLocatorControlledAndOrgIdAndAccountId(true, orgId, accountId);
	}

	public InvSubinventory getById(Integer id) {
		return subInvRepo.findById(id).orElseThrow(() -> new RuntimeException("Subinventory not found: " + id));
	}

	@Transactional
	public InvSubinventory save(InvSubinventory sub) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			sub.setAccountId(accountId);
		if (sub.getStatus() == null)
			sub.setStatus("ACTIVE");
		if (sub.getLocatorControlled() == null)
			sub.setLocatorControlled(false);
		if (sub.getAllowDynamicLocator() == null)
			sub.setAllowDynamicLocator(false);
		if (sub.getLocatorValidationMode() == null)
			sub.setLocatorValidationMode("STRICT");

		// Business rule: if locator_controlled = true, structure must be provided
		if (Boolean.TRUE.equals(sub.getLocatorControlled()) && sub.getLocatorStructureId() == null)
			throw new RuntimeException("locatorStructureId is mandatory when locatorControlled = true");

		// Duplicate code check
		if (sub.getId() == null) {
			subInvRepo.findBySubinventoryCodeAndOrgIdAndAccountId(sub.getSubinventoryCode(), sub.getOrgId(), accountId)
					.ifPresent(e -> {
						throw new RuntimeException("Subinventory code '" + sub.getSubinventoryCode()
								+ "' already exists in org " + sub.getOrgId());
					});
		}
		Long userId = currentUserId();
		sub.setCreatedBy(userId);
		sub.setUpdatedBy(userId);
		return subInvRepo.save(sub);
	}

	@Transactional
	public InvSubinventory update(Integer id, InvSubinventory updated) {
		InvSubinventory existing = getById(id);
		existing.setSubinventoryName(updated.getSubinventoryName());
		existing.setSubinventoryType(updated.getSubinventoryType());
		existing.setLocatorControlled(updated.getLocatorControlled());
		existing.setLocatorStructureId(updated.getLocatorStructureId());
		existing.setAllowDynamicLocator(updated.getAllowDynamicLocator());
		existing.setDefaultLocatorId(updated.getDefaultLocatorId());
		existing.setLocatorValidationMode(updated.getLocatorValidationMode());
		existing.setStatus(updated.getStatus());
		existing.setDescription(updated.getDescription());

		if (Boolean.TRUE.equals(existing.getLocatorControlled()) && existing.getLocatorStructureId() == null)
			throw new RuntimeException("locatorStructureId is mandatory when locatorControlled = true");

		existing.setUpdatedBy(currentUserId());
		return subInvRepo.save(existing);
	}

	@Transactional
	public void delete(Integer id) {
		subInvRepo.deleteById(id);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}