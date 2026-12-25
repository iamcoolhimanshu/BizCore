package com.codewithhimanshu.meeting.repository;

import com.codewithhimanshu.meeting.entity.VideoMeeting_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface VideoMeetingRepository extends JpaRepository<VideoMeeting_t, Integer> {

	List<VideoMeeting_t> findByAccountId(Long accountId);

	List<VideoMeeting_t> findByAccountIdAndIsActive(Long accountId, Boolean isActive);

	Optional<VideoMeeting_t> findByMeetingNumber(String meetingNumber);

	List<VideoMeeting_t> findByAccountIdAndStatus(Long accountId, String status);

	List<VideoMeeting_t> findByAccountIdAndMeetingType(Long accountId, String meetingType);

	List<VideoMeeting_t> findByAccountIdAndPlatform(Long accountId, String platform);

	List<VideoMeeting_t> findByAccountIdAndOwnerUserId(Long accountId, Long ownerUserId);

	List<VideoMeeting_t> findByAccountIdAndHostUserId(Long accountId, Long hostUserId);

	List<VideoMeeting_t> findByAccountIdAndLeadId(Long accountId, Integer leadId);

	List<VideoMeeting_t> findByAccountIdAndContactId(Long accountId, Integer contactId);

	List<VideoMeeting_t> findByAccountIdAndDealId(Long accountId, Integer dealId);

	List<VideoMeeting_t> findByAccountIdAndTicketId(Long accountId, Integer ticketId);

	List<VideoMeeting_t> findByAccountIdAndMeetingDate(Long accountId, LocalDate meetingDate);

	@Query("SELECT m FROM VideoMeeting_t m WHERE m.accountId = :accountId "
			+ "AND m.meetingDate >= :fromDate AND m.meetingDate <= :toDate")
	List<VideoMeeting_t> findByAccountIdAndDateRange(@Param("accountId") Long accountId,
			@Param("fromDate") LocalDate fromDate, @Param("toDate") LocalDate toDate);

	@Query("SELECT m FROM VideoMeeting_t m WHERE m.accountId = :accountId "
			+ "AND m.status = 'Follow-up Pending' AND m.isActive = true")
	List<VideoMeeting_t> findFollowUpPending(@Param("accountId") Long accountId);

	@Query("SELECT m FROM VideoMeeting_t m WHERE m.accountId = :accountId "
			+ "AND m.followUpDueDate <= :today AND m.status NOT IN ('Completed','Closed','Cancelled')")
	List<VideoMeeting_t> findOverdueFollowUps(@Param("accountId") Long accountId, @Param("today") LocalDate today);

	@Query("SELECT m.status, COUNT(m) FROM VideoMeeting_t m WHERE m.accountId = :accountId GROUP BY m.status")
	List<Object[]> countByStatus(@Param("accountId") Long accountId);

	@Query("SELECT m.meetingType, COUNT(m) FROM VideoMeeting_t m WHERE m.accountId = :accountId GROUP BY m.meetingType")
	List<Object[]> countByType(@Param("accountId") Long accountId);

	@Query("SELECT m.platform, COUNT(m) FROM VideoMeeting_t m WHERE m.accountId = :accountId GROUP BY m.platform")
	List<Object[]> countByPlatform(@Param("accountId") Long accountId);

	@Query("SELECT AVG(m.actualDurationMinutes) FROM VideoMeeting_t m WHERE m.accountId = :accountId AND m.actualDurationMinutes IS NOT NULL")
	Double avgActualDuration(@Param("accountId") Long accountId);

	@Query("SELECT m.meetingNumber FROM VideoMeeting_t m WHERE m.accountId = :accountId ORDER BY m.id DESC")
	List<String> findLatestMeetingNumbers(@Param("accountId") Long accountId);
}