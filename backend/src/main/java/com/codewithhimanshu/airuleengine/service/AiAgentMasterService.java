package com.codewithhimanshu.airuleengine.service;

import com.codewithhimanshu.airuleengine.entity.AiAgentMaster;
import com.codewithhimanshu.airuleengine.repository.AiAgentMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AiAgentMasterService {

	@Autowired
	private AiAgentMasterRepository repo;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<AiAgentMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findAll();
		return repo.findByAccountId(accountId);
	}

	public List<AiAgentMaster> getActive() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findByIsActive("Y");
		return repo.findByAccountIdAndIsActive(accountId, "Y");
	}

	public AiAgentMaster getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("Agent not found: " + id));
	}

	public AiAgentMaster getByCode(String code) {
		return repo.findByAgentCode(code).orElseThrow(() -> new RuntimeException("Agent not found: " + code));
	}

	public AiAgentMaster create(AiAgentMaster a) {
		if (a.getIsActive() == null)
			a.setIsActive("Y");
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			a.setAccountId(accountId);
		return repo.save(a);
	}

	public AiAgentMaster update(Long id, AiAgentMaster in) {
		AiAgentMaster ex = getById(id);
		ex.setAgentName(in.getAgentName());
		ex.setDescription(in.getDescription());
		ex.setSupportedEntities(in.getSupportedEntities());
		ex.setSystemPrompt(in.getSystemPrompt());
		ex.setHandoverPrompt(in.getHandoverPrompt());
		ex.setOutputType(in.getOutputType());
		ex.setReferenceDocPaths(in.getReferenceDocPaths());
		ex.setAllowedFsPaths(in.getAllowedFsPaths());
		ex.setAllowFileRead(in.getAllowFileRead());
		ex.setAllowFileWrite(in.getAllowFileWrite());
		ex.setAllowFileEdit(in.getAllowFileEdit());
		ex.setAllowApiCall(in.getAllowApiCall());
		ex.setAllowMemoryRead(in.getAllowMemoryRead());
		ex.setAllowMemoryWrite(in.getAllowMemoryWrite());
		ex.setIsActive(in.getIsActive());
		return repo.save(ex);
	}

	public void delete(Long id) {
		repo.deleteById(id);
	}

	public AiAgentMaster toggleActive(Long id) {
		AiAgentMaster a = getById(id);
		a.setIsActive("Y".equals(a.getIsActive()) ? "N" : "Y");
		return repo.save(a);
	}
}
