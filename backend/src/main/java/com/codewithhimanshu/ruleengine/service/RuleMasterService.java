package com.codewithhimanshu.ruleengine.service;

import com.codewithhimanshu.ruleengine.entity.RuleMaster;
import com.codewithhimanshu.ruleengine.repository.RuleMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RuleMasterService {

	@Autowired
	private RuleMasterRepository ruleMasterRepo;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<RuleMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return ruleMasterRepo.findAll();
		return ruleMasterRepo.findByAccountId(accountId);
	}

	public List<RuleMaster> getAllActive() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return ruleMasterRepo.findByIsActiveTrue();
		return ruleMasterRepo.findByAccountIdAndIsActiveTrue(accountId);
	}

	public RuleMaster getById(Long id) {
		return ruleMasterRepo.findById(id).orElseThrow(() -> new RuntimeException("Rule not found: " + id));
	}

	public RuleMaster create(RuleMaster rule) {
		if (rule.getIsActive() == null)
			rule.setIsActive(true);
		// ✅ Save karte waqt account_id set karo
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			rule.setAccountId(accountId);
		return ruleMasterRepo.save(rule);
	}

	public RuleMaster update(Long id, RuleMaster updated) {
		RuleMaster existing = getById(id);
		existing.setRuleName(updated.getRuleName());
		existing.setEntity(updated.getEntity());
		existing.setSubEntity(updated.getSubEntity());
		existing.setAction(updated.getAction());
		existing.setDescription(updated.getDescription());
		existing.setIsActive(updated.getIsActive());
		existing.setWorkflowId(updated.getWorkflowId());
		return ruleMasterRepo.save(existing);
	}

	public void delete(Long id) {
		ruleMasterRepo.deleteById(id);
	}

	public void toggleActive(Long id) {
		RuleMaster rule = getById(id);
		rule.setIsActive(!rule.getIsActive());
		ruleMasterRepo.save(rule);
	}

	public List<RuleMaster> matchRules(String entity, String subEntity, String action) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return ruleMasterRepo.findByEntityAndSubEntityAndActionAndIsActiveTrue(entity, subEntity, action);
		}
		return ruleMasterRepo.findByEntityAndSubEntityAndActionAndIsActiveTrueAndAccountId(entity, subEntity, action,
				accountId);
	}
}
