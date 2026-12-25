package com.codewithhimanshu.airuleengine.repository;

import com.codewithhimanshu.airuleengine.entity.AiAgentMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AiAgentMasterRepository extends JpaRepository<AiAgentMaster, Long> {

	List<AiAgentMaster> findByIsActive(String isActive);

	Optional<AiAgentMaster> findByAgentCode(String agentCode);

	List<AiAgentMaster> findByAccountId(Long accountId);

	List<AiAgentMaster> findByAccountIdAndIsActive(Long accountId, String isActive);
}
