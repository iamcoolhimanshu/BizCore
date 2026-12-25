package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.CampaignMetrics;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CampaignMetricsRepository extends JpaRepository<CampaignMetrics, Integer> {
	
	Optional<CampaignMetrics> findByCampaignId(Integer campaignId);
}