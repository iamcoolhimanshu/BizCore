package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.ScraperConfig;
import com.codewithhimanshu.leadscraping.entity.ScraperJob;
import com.codewithhimanshu.leadscraping.repository.ScraperJobRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ScraperJobService {

	@Autowired
	private ScraperJobRepository repo;

	@Autowired
	private ScraperConfigService configService;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<ScraperJob> getAll() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdOrderByCreatedAtDesc(org) : repo.findAll();
	}

	public List<ScraperJob> getByConfig(Long configId) {
		return repo.findByConfigIdOrderByCreatedAtDesc(configId);
	}

	public ScraperJob getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("Scraper job not found: " + id));
	}

	public ScraperJob create(Long configId, String triggeredBy) {
		ScraperConfig config = configService.getById(configId);
		if (config.getActiveFlag() == null || !config.getActiveFlag()) {
			throw new RuntimeException("This source is not approved/active. Activate it before running a job.");
		}

		ScraperJob job = new ScraperJob();
		job.setConfigId(configId);
		job.setSourceName(config.getSourceName());
		job.setStatus("QUEUED");
		job.setTriggeredBy(triggeredBy);
		job.setOrgId(orgId());
		return repo.save(job);
	}

	public ScraperJob markRunning(Long jobId) {
		ScraperJob job = getById(jobId);
		job.setStatus("RUNNING");
		job.setStartTime(LocalDateTime.now());
		return repo.save(job);
	}

	public ScraperJob complete(Long jobId, int found, int created, int failed, String error) {
		ScraperJob job = getById(jobId);
		job.setStatus(error != null && !error.isBlank() ? "FAILED" : "COMPLETED");
		job.setEndTime(LocalDateTime.now());
		job.setRecordsFound(found);
		job.setRecordsCreated(created);
		job.setRecordsFailed(failed);
		job.setErrorMessage(error);
		return repo.save(job);
	}

	public ScraperJob retry(Long jobId) {
		ScraperJob old = getById(jobId);
		return create(old.getConfigId(), "RETRY_OF_JOB_" + jobId);
	}
}
