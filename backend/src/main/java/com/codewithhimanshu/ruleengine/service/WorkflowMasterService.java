package com.codewithhimanshu.ruleengine.service;

import com.codewithhimanshu.ruleengine.entity.WorkflowMaster;
import com.codewithhimanshu.ruleengine.repository.WorkflowMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WorkflowMasterService {

	@Autowired
	private WorkflowMasterRepository workflowRepo;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<WorkflowMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return workflowRepo.findAll();
		return workflowRepo.findByAccountId(accountId);
	}

	public WorkflowMaster getById(Long id) {
		return workflowRepo.findById(id).orElseThrow(() -> new RuntimeException("Workflow not found: " + id));
	}

	public WorkflowMaster create(WorkflowMaster wf) {
		if (wf.getIsActive() == null)
			wf.setIsActive(true);
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			wf.setAccountId(accountId);
		return workflowRepo.save(wf);
	}

	public WorkflowMaster update(Long id, WorkflowMaster updated) {
		WorkflowMaster existing = getById(id);
		existing.setName(updated.getName());
		existing.setSteps(updated.getSteps());
		existing.setIsActive(updated.getIsActive());
		return workflowRepo.save(existing);
	}

	public void delete(Long id) {
		workflowRepo.deleteById(id);
	}

	public String execute(Long workflowId, Integer dealId, String triggeredByRule) {
		WorkflowMaster wf = getById(workflowId);
		if (wf == null || Boolean.FALSE.equals(wf.getIsActive())) {
			return "SKIPPED: workflow inactive or not found";
		}
		StringBuilder log = new StringBuilder();
		log.append("Executing workflow [").append(wf.getName()).append("] for deal=").append(dealId)
				.append(" triggered by rule=").append(triggeredByRule).append("\n");

		try {
			String steps = wf.getSteps();
			if (steps == null || steps.isBlank()) {
				log.append("No steps defined.\n");
				return log.toString();
			}
			log.append("Steps: ").append(steps).append("\n");
		} catch (Exception e) {
			log.append("ERROR executing workflow: ").append(e.getMessage()).append("\n");
		}
		return log.toString();
	}
}
