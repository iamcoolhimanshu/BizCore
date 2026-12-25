package com.codewithhimanshu.leadcollaboration.repository;

import com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationMeeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository("leadCollaborationMeetingRepository")
public interface LeadCollaborationMeetingRepository extends JpaRepository<LeadCollaborationMeeting, Long> {
	List<LeadCollaborationMeeting> findByWorkspaceIdOrderByScheduledStartTimeAsc(Long workspaceId);
	List<LeadCollaborationMeeting> findByWorkspaceIdAndVisibilityNotOrderByScheduledStartTimeAsc(Long workspaceId, String visibility);
	void deleteByWorkspaceId(Long workspaceId);
}
