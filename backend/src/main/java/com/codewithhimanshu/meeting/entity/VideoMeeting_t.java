package com.codewithhimanshu.meeting.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.codewithhimanshu.demo.Entity.Extension;
import lombok.*;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "video_meeting")
public class VideoMeeting_t extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "meeting_number", length = 50, unique = true)
	private String meetingNumber;

	@Column(name = "meeting_title", nullable = false, length = 300)
	private String meetingTitle;

	@Column(name = "meeting_type", nullable = false, length = 50)
	private String meetingType;

	@Column(name = "meeting_category", length = 50)
	private String meetingCategory;

	@Column(name = "purpose", columnDefinition = "TEXT")
	private String purpose;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;

	@Column(name = "priority", length = 20)
	private String priority; // Low, Medium, High, Urgent

	@Column(name = "status", nullable = false, length = 50)
	private String status; // Draft, Planned, Scheduled, Invitation Sent, Confirmed, In Progress,
							// Completed, Rescheduled, Cancelled, No Show, Follow-up Pending, Closed

	@Column(name = "result_status", length = 50)
	private String resultStatus; // Completed, No Show, Cancelled, Pending Follow-up

	@Column(name = "source", length = 50)
	private String source; // Manual, Workflow, API, Calendar Sync, Portal

	@Column(name = "meeting_date")
	private LocalDate meetingDate;

	@Column(name = "start_time")
	private LocalDateTime startTime;

	@Column(name = "end_time")
	private LocalDateTime endTime;

	@Column(name = "planned_duration_minutes")
	private Integer plannedDurationMinutes;

	@Column(name = "actual_start_time")
	private LocalDateTime actualStartTime;

	@Column(name = "actual_end_time")
	private LocalDateTime actualEndTime;

	@Column(name = "actual_duration_minutes")
	private Integer actualDurationMinutes;

	@Column(name = "time_zone", length = 100)
	private String timeZone; // e.g. Asia/Kolkata

	@Column(name = "reminder_minutes")
	private Integer reminderMinutes; // Reminder before meeting in minutes

	@Column(name = "follow_up_due_date")
	private LocalDate followUpDueDate;

	@Column(name = "lead_id")
	private Integer leadId;

	@Column(name = "contact_id")
	private Integer contactId;

	@Column(name = "account_id_ref")
	private Integer accountIdRef;

	@Column(name = "deal_id")
	private Integer dealId;

	@Column(name = "ticket_id")
	private Integer ticketId;

	@Column(name = "campaign_id")
	private Integer campaignId;

	@Column(name = "project_id")
	private Integer projectId;

	@Column(name = "owner_user_id")
	private Long ownerUserId;

	@Column(name = "team_department", length = 100)
	private String teamDepartment; // Sales, Support, Success, etc.

	@Column(name = "host_user_id")
	private Long hostUserId;

	@Column(name = "co_host_user_ids", length = 500)
	private String coHostUserIds; // Comma-separated user IDs

	@Column(name = "organizer_name", length = 200)
	private String organizerName;

	@Column(name = "organizer_email", length = 200)
	private String organizerEmail;

	@Column(name = "scheduler_user_id")
	private Long schedulerUserId;

	@Column(name = "participant_types", length = 200)
	private String participantTypes; // Comma-separated: Lead, Contact, Customer, Internal User, Partner

	@Column(name = "primary_participant_name", nullable = false, length = 200)
	private String primaryParticipantName;

	@Column(name = "primary_participant_email", nullable = false, length = 200)
	private String primaryParticipantEmail;

	@Column(name = "participant_phone", length = 30)
	private String participantPhone;

	@Column(name = "total_invited_participants")
	private Integer totalInvitedParticipants;

	@Column(name = "total_attended_participants")
	private Integer totalAttendedParticipants;

	@Column(name = "platform", nullable = false, length = 50)
	private String platform; // Zoom, Google Meet, Microsoft Teams, Webex, Custom

	@Column(name = "platform_meeting_id", length = 200)
	private String platformMeetingId;

	@Column(name = "meeting_link", length = 1000)
	private String meetingLink;

	@Column(name = "host_link", length = 1000)
	private String hostLink;

	@Column(name = "passcode", length = 100)
	private String passcode;

	@Column(name = "dial_in_number", length = 100)
	private String dialInNumber;

	@Column(name = "platform_account", length = 200)
	private String platformAccount;

	@Column(name = "recording_enabled")
	private Boolean recordingEnabled = false;

	@Column(name = "waiting_room_enabled")
	private Boolean waitingRoomEnabled = false;

	@Column(name = "auto_create_meeting")
	private Boolean autoCreateMeeting = false;

	@Column(name = "agenda", nullable = false, columnDefinition = "TEXT")
	private String agenda;

	@Column(name = "pre_meeting_notes", columnDefinition = "TEXT")
	private String preMeetingNotes;

	@Column(name = "discussion_summary", columnDefinition = "TEXT")
	private String discussionSummary;

	@Column(name = "key_pain_points", columnDefinition = "TEXT")
	private String keyPainPoints;

	@Column(name = "customer_requirements", columnDefinition = "TEXT")
	private String customerRequirements;

	@Column(name = "questions_raised", columnDefinition = "TEXT")
	private String questionsRaised;

	@Column(name = "objections", columnDefinition = "TEXT")
	private String objections;

	@Column(name = "outcome", length = 50)
	private String outcome; // Positive, Neutral, Negative, Escalated, Follow-up Needed

	@Column(name = "meeting_result", length = 100)
	private String meetingResult; // Qualified, Demo Done, Issue Resolved, Proposal Needed, Next Meeting Planned,
									// Lost, Won

	@Column(name = "next_action", columnDefinition = "TEXT")
	private String nextAction;

	@Column(name = "next_action_owner_id")
	private Long nextActionOwnerId;

	@Column(name = "follow_up_task_created")
	private Boolean followUpTaskCreated = false;

	@Column(name = "follow_up_task_id")
	private Integer followUpTaskId;

	@Column(name = "next_meeting_required")
	private Boolean nextMeetingRequired = false;

	@Column(name = "next_meeting_date")
	private LocalDate nextMeetingDate;

	@Column(name = "closure_reason", columnDefinition = "TEXT")
	private String closureReason;

	@Column(name = "attendance_status", length = 50)
	private String attendanceStatus; // Attended, Partial, No Show, Cancelled

	@Column(name = "join_rate")
	private Double joinRate; // percentage

	@Column(name = "customer_present")
	private Boolean customerPresent = false;

	@Column(name = "decision_maker_present")
	private Boolean decisionMakerPresent = false;

	@Column(name = "screen_sharing_done")
	private Boolean screenSharingDone = false;

	@Column(name = "demo_completed")
	private Boolean demoCompleted = false;

	@Column(name = "recording_url", length = 1000)
	private String recordingUrl;

	@Column(name = "transcript_available")
	private Boolean transcriptAvailable = false;

	@Column(name = "transcript_url", length = 1000)
	private String transcriptUrl;

	@Column(name = "meeting_rating")
	private Integer meetingRating;

	@Column(name = "last_activity_date")
	private LocalDateTime lastActivityDate;

	@Column(name = "cancelled_by_user_id")
	private Long cancelledByUserId;

	@Column(name = "cancelled_on")
	private LocalDateTime cancelledOn;

	@Column(name = "cancellation_reason", columnDefinition = "TEXT")
	private String cancellationReason;

	@Column(name = "rescheduled_from_meeting_id")
	private Integer rescheduledFromMeetingId;

	@Column(name = "rescheduled_to_meeting_id")
	private Integer rescheduledToMeetingId;

	@Column(name = "is_active")
	private Boolean isActive = true;
}