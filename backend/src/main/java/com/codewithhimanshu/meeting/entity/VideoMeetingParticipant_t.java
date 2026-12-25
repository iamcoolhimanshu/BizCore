package com.codewithhimanshu.meeting.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "video_meeting_participant")
public class VideoMeetingParticipant_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "meeting_id", nullable = false)
	private Integer meetingId;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "participant_name", nullable = false, length = 200)
	private String participantName;

	@Column(name = "participant_email", nullable = false, length = 200)
	private String participantEmail;

	@Column(name = "participant_phone", length = 30)
	private String participantPhone;

	@Column(name = "participant_role", length = 50)
	private String participantRole; // Decision Maker, User, Manager, Technical, Internal, Other

	@Column(name = "participant_entity_type", length = 50)
	private String participantEntityType; // Lead, Contact, Account, Internal

	@Column(name = "related_crm_record_id")
	private Integer relatedCrmRecordId;

	@Column(name = "attendance_status", length = 50)
	private String attendanceStatus; // Invited, Accepted, Declined, Attended, No Show

	@Column(name = "join_time")
	private LocalDateTime joinTime;

	@Column(name = "leave_time")
	private LocalDateTime leaveTime;

	@Column(name = "speaking_role", length = 50)
	private String speakingRole; // Host, Co-host, Participant

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}