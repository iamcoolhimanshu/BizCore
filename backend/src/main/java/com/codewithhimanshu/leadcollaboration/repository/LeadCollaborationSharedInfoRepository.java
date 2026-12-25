package com.codewithhimanshu.leadcollaboration.repository;

import com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationSharedInfo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository("leadCollaborationSharedInfoRepository")
public interface LeadCollaborationSharedInfoRepository extends JpaRepository<LeadCollaborationSharedInfo, Long> {
	List<LeadCollaborationSharedInfo> findByWorkspaceIdOrderByIdAsc(Long workspaceId);
	Optional<LeadCollaborationSharedInfo> findByWorkspaceIdAndFieldKey(Long workspaceId, String fieldKey);
	List<LeadCollaborationSharedInfo> findByWorkspaceIdAndVisibilityNot(Long workspaceId, String visibility);
	void deleteByWorkspaceId(Long workspaceId);
}
