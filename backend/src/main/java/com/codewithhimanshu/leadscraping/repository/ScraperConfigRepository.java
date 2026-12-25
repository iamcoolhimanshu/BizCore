package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.ScraperConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScraperConfigRepository extends JpaRepository<ScraperConfig, Long> {

	List<ScraperConfig> findByOrgId(Long orgId);

	List<ScraperConfig> findByOrgIdAndActiveFlag(Long orgId, Boolean activeFlag);
}
