package com.codewithhimanshu.meeting.repository;

import com.codewithhimanshu.meeting.entity.VideoMeetingAuditLog_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VideoMeetingAuditLogRepository extends JpaRepository<VideoMeetingAuditLog_t, Long> {

	List<VideoMeetingAuditLog_t> findByMeetingIdOrderByCreatedAtDesc(Integer meetingId);

	List<VideoMeetingAuditLog_t> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	List<VideoMeetingAuditLog_t> findByMeetingIdAndAction(Integer meetingId, String action);
}