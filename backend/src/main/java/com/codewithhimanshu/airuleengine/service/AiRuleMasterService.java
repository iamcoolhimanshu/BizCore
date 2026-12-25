package com.codewithhimanshu.airuleengine.service;

import com.codewithhimanshu.airuleengine.entity.AiRuleMaster;
import com.codewithhimanshu.airuleengine.repository.AiRuleMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AiRuleMasterService {

	@Autowired
	private AiRuleMasterRepository repo;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<AiRuleMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findAll();
		return repo.findByAccountId(accountId);
	}

	public List<AiRuleMaster> getActive() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findByActiveFlag("Y");
		return repo.findByAccountIdAndActiveFlag(accountId, "Y");
	}

	public AiRuleMaster getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("AI Rule not found: " + id));
	}

	public AiRuleMaster create(AiRuleMaster r) {
		if (r.getActiveFlag() == null)
			r.setActiveFlag("Y");
		// ✅ account_id set karo
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			r.setAccountId(accountId);
		return repo.save(r);
	}

	public AiRuleMaster update(Long id, AiRuleMaster in) {
		AiRuleMaster ex = getById(id);
		ex.setRuleName(in.getRuleName());
		ex.setDescription(in.getDescription());
		ex.setEntityType(in.getEntityType());
		ex.setTriggerSource(in.getTriggerSource());
		ex.setTriggerEventType(in.getTriggerEventType());
		ex.setTriggerAgeingMinutes(in.getTriggerAgeingMinutes());
		ex.setConditionJson(in.getConditionJson());
		ex.setWorkflowId(in.getWorkflowId());
		ex.setRunFrequencyMinutes(in.getRunFrequencyMinutes());
		ex.setPostWorkflowActionJson(in.getPostWorkflowActionJson());
		ex.setActiveFlag(in.getActiveFlag());
		return repo.save(ex);
	}

	public void delete(Long id) {
		repo.deleteById(id);
	}

	public AiRuleMaster toggleActive(Long id) {
		AiRuleMaster r = getById(id);
		r.setActiveFlag("Y".equals(r.getActiveFlag()) ? "N" : "Y");
		return repo.save(r);
	}
}
