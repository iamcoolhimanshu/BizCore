package com.codewithhimanshu.leadcollaboration.repository;

import com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationWorkspace;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository("leadCollaborationWorkspaceRepository")
public interface LeadCollaborationWorkspaceRepository extends JpaRepository<LeadCollaborationWorkspace, Long> {
	List<LeadCollaborationWorkspace> findAllByOrderByIdDesc();
	List<LeadCollaborationWorkspace> findByAccountIdOrderByIdDesc(Long accountId);
	Optional<LeadCollaborationWorkspace> findByWorkspaceToken(String workspaceToken);
	Optional<LeadCollaborationWorkspace> findFirstByWorkspaceTokenOrderByIdDesc(String workspaceToken);
	Optional<LeadCollaborationWorkspace> findFirstByAccountIdAndLeadIdOrderByIdDesc(Long accountId, Long leadId);
	List<LeadCollaborationWorkspace> findByAccountIdAndLeadIdOrderByIdDesc(Long accountId, Long leadId);
	List<LeadCollaborationWorkspace> findByLeadIdOrderByIdDesc(Long leadId);
	Optional<LeadCollaborationWorkspace> findFirstByLeadIdOrderByIdDesc(Long leadId);
}
