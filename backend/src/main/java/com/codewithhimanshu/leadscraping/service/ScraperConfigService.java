package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.ScraperConfig;
import com.codewithhimanshu.leadscraping.repository.ScraperConfigRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ScraperConfigService {

	@Autowired
	private ScraperConfigRepository repo;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<ScraperConfig> getAll() {
		Long org = orgId();
		return org != null ? repo.findByOrgId(org) : repo.findAll();
	}

	public List<ScraperConfig> getActive() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdAndActiveFlag(org, true) : repo.findAll();
	}

	public ScraperConfig getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("Scraper config not found: " + id));
	}

	public ScraperConfig create(ScraperConfig config) {
		config.setOrgId(orgId());
		if (config.getActiveFlag() == null) {
			config.setActiveFlag(false);
		}
		return repo.save(config);
	}

	public ScraperConfig update(Long id, ScraperConfig in) {
		ScraperConfig existing = getById(id);
		existing.setSourceName(in.getSourceName());
		existing.setAllowedDomains(in.getAllowedDomains());
		existing.setParserType(in.getParserType());
		existing.setSelectors(in.getSelectors());
		existing.setSchedule(in.getSchedule());
		if (in.getRateLimit() != null) {
			existing.setRateLimit(in.getRateLimit());
		}
		existing.setNotes(in.getNotes());
		return repo.save(existing);
	}

	public ScraperConfig setActive(Long id, boolean active) {
		ScraperConfig existing = getById(id);
		existing.setActiveFlag(active);
		return repo.save(existing);
	}

	public void delete(Long id) {
		repo.deleteById(id);
	}
}
