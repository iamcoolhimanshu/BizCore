package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.LeadAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadAssignmentRepository extends JpaRepository<LeadAssignment, Long> {

	List<LeadAssignment> findByLeadIdOrderByAssignedDateDesc(Integer leadId);

	List<LeadAssignment> findByUserIdOrderByAssignedDateDesc(Long userId);

	List<LeadAssignment> findByOrgIdOrderByAssignedDateDesc(Long orgId);

	List<LeadAssignment> findByOrgIdAndStatus(Long orgId, String status);
}
