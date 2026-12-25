package com.codewithhimanshu.airuleengine.repository;

import com.codewithhimanshu.airuleengine.entity.AiRuleMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiRuleMasterRepository extends JpaRepository<AiRuleMaster, Long> {

    List<AiRuleMaster> findByActiveFlag(String activeFlag);

    List<AiRuleMaster> findByEntityTypeAndActiveFlag(String entityType, String activeFlag);

    List<AiRuleMaster> findByAccountId(Long accountId);

    List<AiRuleMaster> findByAccountIdAndActiveFlag(Long accountId, String activeFlag);
}
