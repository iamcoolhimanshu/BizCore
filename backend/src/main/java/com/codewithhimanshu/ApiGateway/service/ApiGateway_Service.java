package com.codewithhimanshu.ApiGateway.service;

import com.codewithhimanshu.ApiGateway.entity.ApiGateway_t;
import com.codewithhimanshu.ApiGateway.repository.ApiGateway_Repository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ApiGateway_Service {

	@Autowired
	private ApiGateway_Repository repository;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<ApiGateway_t> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public ApiGateway_t getById(Long id) {
		return repository.findById(id).orElseThrow(() -> new RuntimeException("API Gateway not found with id: " + id));
	}

	public ApiGateway_t create(ApiGateway_t entity) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			entity.setAccountId(accountId);
		return repository.save(entity);
	}

	public ApiGateway_t update(Long id, ApiGateway_t updated) {
		ApiGateway_t existing = getById(id);
		existing.setGatewayName(updated.getGatewayName());
		existing.setBaseUrl(updated.getBaseUrl());
		existing.setTargetUrl(updated.getTargetUrl());
		existing.setMethod(updated.getMethod());
		existing.setAuthType(updated.getAuthType());
		if (updated.getApiKey() != null && !updated.getApiKey().isBlank()) {
			existing.setApiKey(updated.getApiKey());
		}
		existing.setTimeoutMs(updated.getTimeoutMs());
		existing.setRateLimit(updated.getRateLimit());
		existing.setIsActive(updated.getIsActive());
		existing.setDescription(updated.getDescription());
		existing.setUpdatedBy(updated.getUpdatedBy());
		return repository.save(existing);
	}

	public void delete(Long id) {
		repository.delete(getById(id));
	}

	public List<ApiGateway_t> getActive() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findByIsActiveTrue();
		return repository.findByAccountId(accountId).stream().filter(g -> Boolean.TRUE.equals(g.getIsActive()))
				.collect(java.util.stream.Collectors.toList());
	}
}
