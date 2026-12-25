package com.codewithhimanshu.usersettings.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.codewithhimanshu.usersettings.entity.LevelMaster;
import com.codewithhimanshu.usersettings.repository.LevelMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

@Service
public class LevelMasterService {

	@Autowired
	private LevelMasterRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public LevelMaster save(LevelMaster data) {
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

	public List<LevelMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<LevelMaster> getActiveOnly() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findByActiveTrue()
				: repository.findByAccountIdAndActiveTrue(accountId);
	}

	public LevelMaster getById(Long id) {
		return repository.findById(id).orElse(null);
	}

	public LevelMaster update(LevelMaster data, Long id) {
		LevelMaster existing = repository.findById(id).orElse(null);
		if (existing == null)
			return null;
		existing.setName(data.getName());
		existing.setDescription(data.getDescription());
		existing.setRankOrder(data.getRankOrder());
		existing.setActive(data.isActive());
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