package com.codewithhimanshu.airuleengine.repository;

import com.codewithhimanshu.airuleengine.entity.AiWorkflowMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiWorkflowMasterRepository extends JpaRepository<AiWorkflowMaster, Long> {

	List<AiWorkflowMaster> findByIsActive(String isActive);

	List<AiWorkflowMaster> findByEntityType(String entityType);

	List<AiWorkflowMaster> findByAccountId(Long accountId);

	List<AiWorkflowMaster> findByAccountIdAndIsActive(Long accountId, String isActive);
}
