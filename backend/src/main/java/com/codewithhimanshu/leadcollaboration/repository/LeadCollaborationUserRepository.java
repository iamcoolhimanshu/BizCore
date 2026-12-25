package com.codewithhimanshu.leadcollaboration.repository;

import com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository("leadCollaborationUserRepository")
public interface LeadCollaborationUserRepository extends JpaRepository<LeadCollaborationUser, Long> {
	List<LeadCollaborationUser> findByWorkspaceIdOrderByIdDesc(Long workspaceId);
	Optional<LeadCollaborationUser> findByWorkspaceIdAndEmail(Long workspaceId, String email);
	Optional<LeadCollaborationUser> findByWorkspaceIdAndMobile(Long workspaceId, String mobile);
	void deleteByWorkspaceId(Long workspaceId);
}
