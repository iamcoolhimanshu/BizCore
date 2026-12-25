package com.codewithhimanshu.meeting.repository;

import com.codewithhimanshu.meeting.entity.VideoMeetingAction_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VideoMeetingActionRepository extends JpaRepository<VideoMeetingAction_t, Integer> {

	List<VideoMeetingAction_t> findByMeetingId(Integer meetingId);

	List<VideoMeetingAction_t> findByMeetingIdAndAccountId(Integer meetingId, Long accountId);

	List<VideoMeetingAction_t> findByAccountIdAndAssignedToUserId(Long accountId, Long userId);

	List<VideoMeetingAction_t> findByAccountIdAndStatus(Long accountId, String status);

	void deleteByMeetingId(Integer meetingId);
}