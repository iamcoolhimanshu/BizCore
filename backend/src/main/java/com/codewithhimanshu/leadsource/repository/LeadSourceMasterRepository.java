package com.codewithhimanshu.leadsource.repository;

import com.codewithhimanshu.leadsource.entity.LeadSourceMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadSourceMasterRepository extends JpaRepository<LeadSourceMaster, Long> {

	List<LeadSourceMaster> findByOrgId(Long orgId);

	List<LeadSourceMaster> findByOrgIdAndSourceStatus(Long orgId, String sourceStatus);

	List<LeadSourceMaster> findByOrgIdAndLeadChannel(Long orgId, String leadChannel);

	List<LeadSourceMaster> findByOrgIdAndLeadSource(Long orgId, String leadSource);

	List<LeadSourceMaster> findBySourceStatusIgnoreCase(String sourceStatus);

	boolean existsByOrgIdAndLeadSourceIgnoreCaseAndLeadSourceDetailIgnoreCase(Long orgId, String leadSource,
			String leadSourceDetail);

	boolean existsByOrgIdAndLeadSourceIgnoreCase(Long orgId, String leadSource);
}