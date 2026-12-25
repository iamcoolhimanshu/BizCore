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
@Table(name = "video_meeting_note")
public class VideoMeetingNote_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "meeting_id", nullable = false)
	private Integer meetingId;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "note_type", length = 50)
	private String noteType;

	@Column(name = "note_text", nullable = false, columnDefinition = "TEXT")
	private String noteText;

	@Column(name = "added_by_user_id")
	private Long addedByUserId;

	@Column(name = "added_by_name", length = 200)
	private String addedByName;

	@Column(name = "is_internal")
	private Boolean isInternal = false;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}