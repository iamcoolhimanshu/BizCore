package com.codewithhimanshu.leadcollaboration.repository;

import com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository("leadCollaborationActivityLogRepository")
public interface LeadCollaborationActivityLogRepository extends JpaRepository<LeadCollaborationActivityLog, Long> {
	List<LeadCollaborationActivityLog> findByWorkspaceIdOrderByIdDesc(Long workspaceId);
	List<LeadCollaborationActivityLog> findByAccountIdOrderByIdDesc(Long accountId);
	List<LeadCollaborationActivityLog> findAllByOrderByIdDesc();
	void deleteByWorkspaceId(Long workspaceId);
}
