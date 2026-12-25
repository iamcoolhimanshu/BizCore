package com.codewithhimanshu.partner.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "referral_partner")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReferralPartner {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "referral_partner_id", unique = true)
	private String referralPartnerId;

	@Column(name = "referral_partner_name")
	private String referralPartnerName;

	@Column(name = "referral_code", unique = true)
	private String referralCode;

	@Column(name = "partner_type")
	private String partnerType;

	@Column(name = "contact_person")
	private String contactPerson;

	@Column(name = "mobile_number")
	private String mobileNumber;

	private String email;

	private String address;
	private String city;
	private String state;
	private String country;

	@Column(name = "notification_preference")
	private String notificationPreference;

	@Column(name = "credit_window_days")
	private Integer creditWindowDays;

	@Column(name = "commission_type")
	private String commissionType;

	@Column(name = "commission_value")
	private String commissionValue;

	@Column(name = "bank_details")
	private String bankDetails;

	@Column(name = "pan_or_tax_id")
	private String panOrTaxId;

	private String status;

	@Column(columnDefinition = "TEXT")
	private String notes;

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