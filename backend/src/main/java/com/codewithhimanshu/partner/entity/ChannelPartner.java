package com.codewithhimanshu.partner.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "channel_partner")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChannelPartner {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "channel_partner_id", unique = true)
	private String channelPartnerId;

	@Column(name = "channel_partner_name")
	private String channelPartnerName;

	@Column(name = "partner_type")
	private String partnerType;

	@Column(name = "business_function")
	private String businessFunction;

	@Column(name = "enterprise_partner_manager")
	private String enterprisePartnerManager;

	@Column(name = "partner_manager")
	private String partnerManager;

	@Column(name = "parent_channel_partner")
	private String parentChannelPartner;

	private String company;

	@Column(name = "contact_person")
	private String contactPerson;

	@Column(name = "mobile_number")
	private String mobileNumber;

	private String email;
	private String address;

	@Column(name = "gst_number")
	private String gstNumber;

	@Column(name = "pan_number")
	private String panNumber;

	private String territory;

	@Column(name = "channel_code")
	private String channelCode;

	@Column(name = "agreement_start_date")
	private String agreementStartDate;

	@Column(name = "agreement_end_date")
	private String agreementEndDate;

	private String status;
	@Column(name = "activity_notes", columnDefinition = "TEXT")
	private String activityNotes;

	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	@Column(name = "created_by")
	private Long createdBy;

	@Column(name = "updated_by")
	private Long updatedBy;

	@PrePersist
	protected void onCreate() {
		createdAt = LocalDateTime.now();
		updatedAt = LocalDateTime.now();
		if (status == null)
			status = "Active";
	}

	@PreUpdate
	protected void onUpdate() {
		updatedAt = LocalDateTime.now();
	}
}