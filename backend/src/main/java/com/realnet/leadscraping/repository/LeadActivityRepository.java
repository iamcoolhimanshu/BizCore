package com.realnet.leadscraping.repository;

import com.realnet.leadscraping.entity.LeadActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadActivityRepository extends JpaRepository<LeadActivity, Long> {

	List<LeadActivity> findByLeadIdOrderByCreatedAtDesc(Integer leadId);

	List<LeadActivity> findByOrgIdOrderByCreatedAtDesc(Long orgId);
}
