package com.codewithhimanshu.opportunity.repository;

import com.codewithhimanshu.opportunity.entity.OpportunityMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OpportunityMasterRepository extends JpaRepository<OpportunityMaster, Long> {

    List<OpportunityMaster> findByProspectId(Long prospectId);

    List<OpportunityMaster> findByStage(String stage);

    List<OpportunityMaster> findByAssignedTo(Long userId);

    List<OpportunityMaster> findByOrgId(Long orgId);
}
