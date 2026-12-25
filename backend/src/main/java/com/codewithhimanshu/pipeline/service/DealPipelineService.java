package com.codewithhimanshu.pipeline.service;

import com.codewithhimanshu.pipeline.entity.DealPipelineMaster;
import com.codewithhimanshu.pipeline.repository.DealPipelineMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DealPipelineService {

	@Autowired
	private DealPipelineMasterRepository repo;

	@Autowired
	private AppUserServiceImpl appUserService;

	private boolean isBlank(String str) {
		return str == null || str.trim().isEmpty();
	}

	public List<DealPipelineMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findAllByOrderByCreatedAtDesc();
		return repo.findByAccountIdOrderByCreatedAtDesc(accountId);
	}

	public List<DealPipelineMaster> getActive() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repo.findByIsActiveTrue();
		return repo.findByAccountIdAndIsActiveTrue(accountId);
	}

	public Optional<DealPipelineMaster> getActiveByBuAndProduct(String buCode, String productCode) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return repo.findByBuCodeAndProductCodeAndIsActiveTrue(buCode, productCode);
		}
		return repo.findByBuCodeAndProductCodeAndIsActiveTrueAndAccountId(buCode, productCode, accountId);
	}

	public DealPipelineMaster getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("Pipeline not found: " + id));
	}

	public DealPipelineMaster create(DealPipelineMaster pipeline) {

		if (isBlank(pipeline.getPipelineCode())) {

			String base = "PIPE_" + (!isBlank(pipeline.getBuCode()) ? pipeline.getBuCode().toUpperCase() : "GEN") + "_"
					+ (!isBlank(pipeline.getProductCode()) ? pipeline.getProductCode().toUpperCase() : "DEFAULT");

			String code = base;
			int suffix = 2;

			while (repo.existsByPipelineCode(code)) {
				code = base + "_" + suffix++;
			}
			pipeline.setPipelineCode(code);

		} else {

			if (repo.existsByPipelineCode(pipeline.getPipelineCode())) {
				Long accountId = appUserService.getLoggedInUserAccountId();
				String scopedCode = pipeline.getPipelineCode()
						+ (accountId != null ? "_" + accountId : "_" + System.currentTimeMillis());
				int suffix = 2;
				while (repo.existsByPipelineCode(scopedCode)) {
					scopedCode = pipeline.getPipelineCode()
							+ (accountId != null ? "_" + accountId : "_" + System.currentTimeMillis()) + "_" + suffix++;
				}
				pipeline.setPipelineCode(scopedCode);
			}
		}

		if (pipeline.getVersionNo() == null)
			pipeline.setVersionNo("1");

		if (pipeline.getStagesJson() != null && pipeline.getPipelineSnapshotJson() == null) {
			pipeline.setPipelineSnapshotJson(pipeline.getStagesJson());
		}

		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			pipeline.setAccountId(accountId);

		return repo.save(pipeline);
	}

	public DealPipelineMaster update(Long id, DealPipelineMaster updated) {
		DealPipelineMaster existing = getById(id);

		existing.setPipelineName(updated.getPipelineName());
		existing.setBuCode(updated.getBuCode());
		existing.setProductCode(updated.getProductCode());
		existing.setActive(updated.isActive());
		existing.setStagesJson(updated.getStagesJson());
		if (updated.getOrgId() != null)
			existing.setOrgId(updated.getOrgId());

		if (updated.getStagesJson() != null) {
			existing.setPipelineSnapshotJson(updated.getStagesJson());
		}

		if (updated.getVersionNo() != null)
			existing.setVersionNo(updated.getVersionNo());

		return repo.save(existing);
	}

	public void delete(Long id) {
		repo.deleteById(id);
	}

	public DealPipelineMaster toggleActive(Long id, boolean active) {
		DealPipelineMaster p = getById(id);
		p.setActive(active);
		return repo.save(p);
	}

	public DealPipelineMaster toggleActive(Long id) {
		DealPipelineMaster p = getById(id);
		p.setActive(!p.isActive());
		return repo.save(p);
	}
}