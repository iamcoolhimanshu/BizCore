package com.codewithhimanshu.leadcollaboration.repository;

import com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationSignal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository("leadCollaborationSignalRepository")
public interface LeadCollaborationSignalRepository extends JpaRepository<LeadCollaborationSignal, Long> {
	List<LeadCollaborationSignal> findByWorkspaceIdOrderByIdDesc(Long workspaceId);
	List<LeadCollaborationSignal> findByWorkspaceIdAndStatus(Long workspaceId, String status);
	void deleteByWorkspaceId(Long workspaceId);
}
