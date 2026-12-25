package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.ScraperJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScraperJobRepository extends JpaRepository<ScraperJob, Long> {

	List<ScraperJob> findByOrgIdOrderByCreatedAtDesc(Long orgId);

	List<ScraperJob> findByConfigIdOrderByCreatedAtDesc(Long configId);

	List<ScraperJob> findByOrgIdAndStatus(Long orgId, String status);
}
