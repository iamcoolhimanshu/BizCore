package com.codewithhimanshu.leadcollaboration.repository;

import com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository("leadCollaborationDocumentRepository")
public interface LeadCollaborationDocumentRepository extends JpaRepository<LeadCollaborationDocument, Long> {
	List<LeadCollaborationDocument> findByWorkspaceIdOrderByIdDesc(Long workspaceId);
	List<LeadCollaborationDocument> findByWorkspaceIdAndVisibilityNot(Long workspaceId, String visibility);
	void deleteByWorkspaceId(Long workspaceId);
}
