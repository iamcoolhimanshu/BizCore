package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeadMasterRepository extends JpaRepository<LeadMaster, Long> {

	List<LeadMaster> findByOrgIdOrderByCreatedAtDesc(Long orgId);

	List<LeadMaster> findByOrgIdAndStatus(Long orgId, String status);

	List<LeadMaster> findByOrgIdAndDuplicateFlag(Long orgId, Boolean duplicateFlag);

	Optional<LeadMaster> findByRawLeadCaptureId(Long rawLeadCaptureId);

	Optional<LeadMaster> findFirstByOrgIdAndEmailIgnoreCase(Long orgId, String email);

	Optional<LeadMaster> findFirstByOrgIdAndPhone(Long orgId, String phone);

	Optional<LeadMaster> findFirstByOrgIdAndWebsiteIgnoreCase(Long orgId, String website);

	Optional<LeadMaster> findFirstByOrgIdAndCompanyNameIgnoreCase(Long orgId, String companyName);
}
