package com.codewithhimanshu.airuleengine.service;

import com.codewithhimanshu.airuleengine.entity.AiApiMaster;
import com.codewithhimanshu.airuleengine.repository.AiApiMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AiApiMasterService {

	@Autowired
	private AiApiMasterRepository repo;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<AiApiMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findAll();
		return repo.findByAccountId(accountId);
	}

	public List<AiApiMaster> getActive() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findByIsActive("Y");
		return repo.findByAccountIdAndIsActive(accountId, "Y");
	}

	public AiApiMaster getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("API not found: " + id));
	}

	public AiApiMaster create(AiApiMaster a) {
		if (a.getIsActive() == null)
			a.setIsActive("Y");
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			a.setAccountId(accountId);
		return repo.save(a);
	}

	public AiApiMaster update(Long id, AiApiMaster in) {
		AiApiMaster ex = getById(id);
		ex.setApiName(in.getApiName());
		ex.setDescription(in.getDescription());
		ex.setBaseUrl(in.getBaseUrl());
		ex.setEndpointPath(in.getEndpointPath());
		ex.setHttpMethod(in.getHttpMethod());
		ex.setAuthType(in.getAuthType());
		ex.setTokenValue(in.getTokenValue());
		ex.setHeaderTemplate(in.getHeaderTemplate());
		ex.setRequestTemplate(in.getRequestTemplate());
		ex.setMatchKeywords(in.getMatchKeywords());
		ex.setResponseHandlingType(in.getResponseHandlingType());
		ex.setIsActive(in.getIsActive());
		return repo.save(ex);
	}

	public void delete(Long id) {
		repo.deleteById(id);
	}

	public AiApiMaster toggleActive(Long id) {
		AiApiMaster a = getById(id);
		a.setIsActive("Y".equals(a.getIsActive()) ? "N" : "Y");
		return repo.save(a);
	}
}
