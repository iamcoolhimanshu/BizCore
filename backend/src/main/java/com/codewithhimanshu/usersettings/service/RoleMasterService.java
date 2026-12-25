package com.codewithhimanshu.usersettings.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.codewithhimanshu.usersettings.entity.RoleMaster;
import com.codewithhimanshu.usersettings.repository.RoleMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

@Service
public class RoleMasterService {

	@Autowired
	private RoleMasterRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public RoleMaster save(RoleMaster data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);
		return repository.save(data);
	}

	public List<RoleMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<RoleMaster> getActiveOnly() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findByActiveTrue()
				: repository.findByAccountIdAndActiveTrue(accountId);
	}

	public RoleMaster getById(Long id) {
		return repository.findById(id).orElse(null);
	}

	public RoleMaster update(RoleMaster data, Long id) {
		RoleMaster existing = repository.findById(id).orElse(null);
		if (existing == null)
			return null;
		existing.setName(data.getName());
		existing.setDescription(data.getDescription());
		existing.setActive(data.isActive());
		existing.setLevelMasterId(data.getLevelMasterId());
		existing.setUpdatedBy(currentUserId());
		return repository.save(existing);
	}

	public void deleteById(Long id) {
		repository.deleteById(id);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}