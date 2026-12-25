package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.LoyaltyRule;
import com.codewithhimanshu.demo.Repository.LoyaltyRuleRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LoyaltyRuleService {

	@Autowired
	private LoyaltyRuleRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	// ── CREATE ────────────────────────────────────────────────────
	public LoyaltyRule save(LoyaltyRule data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		// Default status
		if (data.getStatus() == null || data.getStatus().isBlank())
			data.setStatus("Draft");
		if (data.getRule_priority() == null)
			data.setRule_priority(1);
		if (data.getLogic() == null || data.getLogic().isBlank())
			data.setLogic("AND");
		return repository.save(data);
	}

	// ── READ ALL ──────────────────────────────────────────────────
	public List<LoyaltyRule> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		// Return sorted by priority ascending
		return repository.findByAccountIdOrderByRule_priorityAsc(accountId);
	}

	// ── READ BY ID ────────────────────────────────────────────────
	public LoyaltyRule getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	// ── UPDATE ────────────────────────────────────────────────────
	public LoyaltyRule update(LoyaltyRule data, Integer id) {
		LoyaltyRule old = repository.findById(id).orElse(null);
		if (old == null)
			return data;

		if (data.getRule_name() != null)
			old.setRule_name(data.getRule_name());
		if (data.getRule_description() != null)
			old.setRule_description(data.getRule_description());
		if (data.getRule_category() != null)
			old.setRule_category(data.getRule_category());
		if (data.getRule_priority() != null)
			old.setRule_priority(data.getRule_priority());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getEffective_date() != null)
			old.setEffective_date(data.getEffective_date());
		if (data.getExpiry_date() != null)
			old.setExpiry_date(data.getExpiry_date());
		if (data.getTrigger() != null)
			old.setTrigger(data.getTrigger());
		if (data.getLogic() != null)
			old.setLogic(data.getLogic());
		if (data.getConditions_json() != null)
			old.setConditions_json(data.getConditions_json());
		if (data.getActions_json() != null)
			old.setActions_json(data.getActions_json());

		return repository.save(old);
	}

	// ── DELETE ────────────────────────────────────────────────────
	public void delete(Integer id) {
		repository.deleteById(id);
	}

	// ── GET ACTIVE RULES (for Rule Engine) ────────────────────────
	public List<LoyaltyRule> getActiveRules() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountIdAndStatus(accountId, "Active");
	}
}