package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.LeadEnrichment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeadEnrichmentRepository extends JpaRepository<LeadEnrichment, Long> {

	Optional<LeadEnrichment> findFirstByLeadIdOrderByCreatedAtDesc(Long leadId);

	List<LeadEnrichment> findByOrgIdOrderByCreatedAtDesc(Long orgId);

	List<LeadEnrichment> findByLeadId(Long leadId);
}