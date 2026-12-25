package com.codewithhimanshu.airuleengine.service;

import com.codewithhimanshu.airuleengine.entity.AiWorkflowMaster;
import com.codewithhimanshu.airuleengine.repository.AiWorkflowMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AiWorkflowMasterService {

	@Autowired
	private AiWorkflowMasterRepository repo;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<AiWorkflowMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findAll();
		return repo.findByAccountId(accountId);
	}

	public List<AiWorkflowMaster> getActive() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findByIsActive("Y");
		return repo.findByAccountIdAndIsActive(accountId, "Y");
	}

	public AiWorkflowMaster getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("AI Workflow not found: " + id));
	}

	public AiWorkflowMaster create(AiWorkflowMaster w) {
		if (w.getIsActive() == null)
			w.setIsActive("Y");
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			w.setAccountId(accountId);
		return repo.save(w);
	}

	public AiWorkflowMaster update(Long id, AiWorkflowMaster in) {
		AiWorkflowMaster ex = getById(id);
		ex.setWorkflowName(in.getWorkflowName());
		ex.setDescription(in.getDescription());
		ex.setEntityType(in.getEntityType());
		ex.setWorkflowStepsJson(in.getWorkflowStepsJson());
		ex.setPostExecutionActionJson(in.getPostExecutionActionJson());
		ex.setIsActive(in.getIsActive());
		return repo.save(ex);
	}

	public void delete(Long id) {
		repo.deleteById(id);
	}

	public AiWorkflowMaster toggleActive(Long id) {
		AiWorkflowMaster w = getById(id);
		w.setIsActive("Y".equals(w.getIsActive()) ? "N" : "Y");
		return repo.save(w);
	}
}
