package com.codewithhimanshu.ruleengine.repository;

import com.codewithhimanshu.ruleengine.entity.WorkflowMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WorkflowMasterRepository extends JpaRepository<WorkflowMaster, Long> {

    List<WorkflowMaster> findByIsActiveTrue();

    // ✅ ACCOUNT ISOLATION
    List<WorkflowMaster> findByAccountId(Long accountId);

    List<WorkflowMaster> findByAccountIdAndIsActiveTrue(Long accountId);
}
