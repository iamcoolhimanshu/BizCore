package com.codewithhimanshu.ruleengine.repository;

import com.codewithhimanshu.ruleengine.entity.RuleMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RuleMasterRepository extends JpaRepository<RuleMaster, Long> {

    List<RuleMaster> findByEntityAndSubEntityAndActionAndIsActiveTrue(
            String entity, String subEntity, String action);

    List<RuleMaster> findByIsActiveTrue();

    Optional<RuleMaster> findByRuleName(String ruleName);

    // ✅ ACCOUNT ISOLATION
    List<RuleMaster> findByAccountId(Long accountId);

    List<RuleMaster> findByAccountIdAndIsActiveTrue(Long accountId);

    List<RuleMaster> findByEntityAndSubEntityAndActionAndIsActiveTrueAndAccountId(
            String entity, String subEntity, String action, Long accountId);
}
