package com.codewithhimanshu.meeting.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "video_meeting_audit_log")
public class VideoMeetingAuditLog_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "meeting_id", nullable = false)
	private Integer meetingId;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "action", nullable = false, length = 100)
	private String action;
	@Column(name = "old_value", columnDefinition = "TEXT")
	private String oldValue;

	@Column(name = "new_value", columnDefinition = "TEXT")
	private String newValue;

	@Column(name = "field_changed", length = 100)
	private String fieldChanged;

	@Column(name = "performed_by_user_id")
	private Long performedByUserId;

	@Column(name = "performed_by_name", length = 200)
	private String performedByName;

	@Column(name = "remarks", length = 500)
	private String remarks;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}