package com.realnet.leadcollaboration.repository;

import com.realnet.leadcollaboration.entity.LeadCollaborationMeeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository("leadCollaborationMeetingRepository")
public interface LeadCollaborationMeetingRepository extends JpaRepository<LeadCollaborationMeeting, Long> {
	List<LeadCollaborationMeeting> findByWorkspaceIdOrderByScheduledStartTimeAsc(Long workspaceId);
	List<LeadCollaborationMeeting> findByWorkspaceIdAndVisibilityNotOrderByScheduledStartTimeAsc(Long workspaceId, String visibility);
	void deleteByWorkspaceId(Long workspaceId);
}
