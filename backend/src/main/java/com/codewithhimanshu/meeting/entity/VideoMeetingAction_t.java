package com.codewithhimanshu.meeting.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "video_meeting_action")
public class VideoMeetingAction_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "meeting_id", nullable = false)
	private Integer meetingId;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "action_title", nullable = false, length = 500)
	private String actionTitle;

	@Column(name = "action_description", columnDefinition = "TEXT")
	private String actionDescription;

	@Column(name = "assigned_to_user_id")
	private Long assignedToUserId;

	@Column(name = "assigned_to_name", length = 200)
	private String assignedToName;

	@Column(name = "due_date")
	private LocalDate dueDate;

	@Column(name = "priority", length = 20)
	private String priority;

	@Column(name = "status", length = 50)
	private String status;

	@Column(name = "completed_on")
	private LocalDateTime completedOn;

	@Column(name = "notes", columnDefinition = "TEXT")
	private String notes;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}