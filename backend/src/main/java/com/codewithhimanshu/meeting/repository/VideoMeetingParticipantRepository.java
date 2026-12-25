package com.codewithhimanshu.meeting.repository;

import com.codewithhimanshu.meeting.entity.VideoMeetingParticipant_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VideoMeetingParticipantRepository extends JpaRepository<VideoMeetingParticipant_t, Integer> {

    List<VideoMeetingParticipant_t> findByMeetingId(Integer meetingId);

    List<VideoMeetingParticipant_t> findByMeetingIdAndAccountId(Integer meetingId, Long accountId);

    void deleteByMeetingId(Integer meetingId);

    long countByMeetingId(Integer meetingId);

    long countByMeetingIdAndAttendanceStatus(Integer meetingId, String attendanceStatus);
}