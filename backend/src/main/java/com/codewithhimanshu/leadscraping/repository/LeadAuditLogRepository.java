package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.LeadAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadAuditLogRepository extends JpaRepository<LeadAuditLog, Long> {

	List<LeadAuditLog> findByOrgIdOrderByPerformedAtDesc(Long orgId);

	List<LeadAuditLog> findByLeadIdOrderByPerformedAtDesc(Long leadId);

	List<LeadAuditLog> findByOrgIdAndActionOrderByPerformedAtDesc(Long orgId, String action);
}
