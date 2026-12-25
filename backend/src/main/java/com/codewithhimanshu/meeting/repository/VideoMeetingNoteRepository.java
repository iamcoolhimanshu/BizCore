package com.codewithhimanshu.meeting.repository;

import com.codewithhimanshu.meeting.entity.VideoMeetingNote_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VideoMeetingNoteRepository extends JpaRepository<VideoMeetingNote_t, Integer> {

	List<VideoMeetingNote_t> findByMeetingId(Integer meetingId);

	List<VideoMeetingNote_t> findByMeetingIdAndIsInternal(Integer meetingId, Boolean isInternal);

	List<VideoMeetingNote_t> findByMeetingIdAndAccountId(Integer meetingId, Long accountId);

	void deleteByMeetingId(Integer meetingId);
}