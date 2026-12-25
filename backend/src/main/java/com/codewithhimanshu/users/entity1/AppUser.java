package com.codewithhimanshu.users.entity1;

import java.io.Serializable;
import java.sql.Blob;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.Set;

import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.FetchType;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.JoinTable;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import javax.persistence.Transient;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.codewithhimanshu.users.entity.PasswordResetToken;
import com.codewithhimanshu.users.entity.Role;
import com.codewithhimanshu.users.entity.Sys_Accounts;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Entity
@Table(name = "SEC_USERS")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString(exclude = "roles")
public class AppUser implements Serializable {

	private static final long serialVersionUID = 1L;

	@Id
	@Column(name = "user_id")
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long userId;

	@Column(name = "user_name", unique = true)
	private String username;

	@Column(name = "user_passw")
	private String userPassw;

	private String title;
	private String shortName;
	private String fullName;
	private Date expiryDate;
	private String daysMth;
	private Long noDaysMth;
	private String status;

	@Column(name = "change_passw")
	private String changePassw;

	private String createby;

	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
	@Column(name = "createdate", nullable = false, updatable = false)
	@CreatedDate
	private LocalDateTime createdate;

	private String updateby;

	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
	@Temporal(TemporalType.TIMESTAMP)
	@LastModifiedDate
	private Date updatedate;

	@ManyToOne
	@JoinColumn(name = "usr_grp")
	private AppUserRole usrGrp;

	private String langCode;
	private String firstLogin;

	@Column(name = "level")
	private String level;

	@Column(name = "role_master_id")
	private Long roleMasterId;

	@Column(name = "report_to")
	private Long reportTo;

	@Column(name = "department", length = 150)
	private String department;

	@Transient
	private String roleMasterName;

	@Column(name = "emp_photo_url", columnDefinition = "TEXT")
	private String empPhotoUrl;

	@ManyToOne
	@JoinColumn(name = "position_code")
	private AppUserPosition positionCode;

	@ManyToOne
	@JoinColumn(name = "department_code")
	private AppUserDepartment departmentCode;

	@JsonIgnore
	@ManyToOne
	private Sys_Accounts Account;

	private String email;

	@Column(name = "notification", columnDefinition = "TEXT")
	private String notification;

	private Long customerId;
	private String password1;
	private String password2;
	private String password3;
	private String password4;
	private Long pwdChangedCnt;
	private Date lastPwdChangedDate;

	@JsonIgnore
	private Blob photo;

	private String photoName;
	private String provider;
	private String country;
	private String depString;
	private boolean isBlocked;

	@Column(name = "about", columnDefinition = "TEXT")
	private String about;

	private Long checknumber;
	private String working;
	private String accesstype;

	@Column(name = "ai_google_api_key", columnDefinition = "TEXT")
	private String aiGoogleApiKey;

	@Column(name = "ai_gemini_model", length = 100)
	private String aiGeminiModel;

	@Column(name = "ai_openai_key", columnDefinition = "TEXT")
	private String aiOpenaiKey;

	@Column(name = "ai_openai_model", length = 100)
	private String aiOpenaiModel;

	@Column(name = "ai_groq_key", columnDefinition = "TEXT")
	private String aiGroqKey;

	@Column(name = "ai_groq_model", length = 100)
	private String aiGroqModel;

	@Column(name = "ai_preferred_provider", length = 50)
	private String aiPreferredProvider;

	@Column(name = "captcha_recaptcha_secret", columnDefinition = "TEXT")
	private String captchaRecaptchaSecret;

	@Column(name = "captcha_turnstile_secret", columnDefinition = "TEXT")
	private String captchaTurnstileSecret;

	@Column(name = "apollo_api_key", columnDefinition = "TEXT")
	private String apolloApiKey;

	@Column(name = "ocr_space_api_key", columnDefinition = "TEXT")
	private String ocrSpaceApiKey;

	@Column(name = "google_places_api_key", columnDefinition = "TEXT")
	private String googlePlacesApiKey;

	@Column(name = "linkedin_connector_api_url", columnDefinition = "TEXT")
	private String linkedinConnectorApiUrl;

	@Column(name = "linkedin_connector_api_key", columnDefinition = "TEXT")
	private String linkedinConnectorApiKey;

	@Column(name = "linkedin_connector_webhook_secret", columnDefinition = "TEXT")
	private String linkedinConnectorWebhookSecret;

	@Column(name = "mail_provider", length = 50)
	private String mailProvider;

	@Column(name = "mail_sender_name", length = 100)
	private String mailSenderName;

	@Column(name = "mail_sender_email", length = 100)
	private String mailSenderEmail;

	@Column(name = "mail_reply_to", length = 100)
	private String mailReplyTo;

	@Column(name = "mail_smtp_host", length = 100)
	private String mailSmtpHost;

	@Column(name = "mail_smtp_port", length = 10)
	private String mailSmtpPort;

	@Column(name = "mail_smtp_username", length = 100)
	private String mailSmtpUsername;

	@Column(name = "mail_smtp_password", columnDefinition = "TEXT")
	private String mailSmtpPassword;

	@Column(name = "mail_smtp_encryption", length = 20)
	private String mailSmtpEncryption;

	@Column(name = "mail_imap_host", length = 100)
	private String mailImapHost;

	@Column(name = "mail_imap_port", length = 10)
	private String mailImapPort;

	@Column(name = "mail_imap_username", length = 100)
	private String mailImapUsername;

	@Column(name = "mail_imap_password", columnDefinition = "TEXT")
	private String mailImapPassword;

	@Column(name = "mail_imap_encryption", length = 20)
	private String mailImapEncryption;

	private String random_no;
	private Long mob_no;
	private boolean IsComplete;
	private boolean active;

	@Transient
	private String customerNumer;
	@Transient
	private String positionCodeString;
	@Transient
	private String departmentCodeString;

	private Long usrGrpId;

	@Column(name = "supplier_id")
	private Long supplierId;

	@Column(name = "is_supplier")
	private Boolean isSupplier;

	@Column(name = "dealer_id")
	private Long dealerId;

	@Column(name = "is_dealer")
	private Boolean isDealer;

	@Column(name = "is_service_user")
	private Boolean isServiceUser;

	@Column(name = "service_management_user")
	private Boolean serviceManagementUser;

	@Column(name = "service_engineer")
	private Boolean serviceEngineer;

	@Column(name = "dealer_entity_name", length = 255)
	private String dealerEntityName;

	@Column(name = "dealer_gst_no", length = 50)
	private String dealerGstNo;

	@Column(name = "dealer_principal_company_id")
	private Long dealerPrincipalCompanyId;

	@Column(name = "dealer_principal_company_name", length = 255)
	private String dealerPrincipalCompanyName;

	@Column(name = "service_supervisor_id")
	private Long serviceSupervisorId;

	@Column(name = "service_supervisor_name", length = 255)
	private String serviceSupervisorName;

	@Column(name = "service_franchisee_id")
	private Long serviceFranchiseeId;

	@Column(name = "service_franchisee_name", length = 255)
	private String serviceFranchiseeName;

	@Column(name = "service_base_location", length = 255)
	private String serviceBaseLocation;

	@Column(name = "is_delivery_boy")
	private Boolean isDeliveryBoy = false;

	@Column(name = "delivery_boy_id")
	private Long deliveryBoyId;

	@Column(name = "failed_login_attempts")
	private Integer failedLoginAttempts = 0;

	@Temporal(TemporalType.TIMESTAMP)
	@Column(name = "locked_at")
	private Date lockedAt;

	@Column(name = "lock_reason", length = 500)
	private String lockReason;

	@Temporal(TemporalType.TIMESTAMP)
	@Column(name = "last_login_at")
	private Date lastLoginAt;

	@Column(name = "last_login_ip", length = 100)
	private String lastLoginIp;

	@Column(name = "two_factor_enabled")
	private Boolean twoFactorEnabled = false;

	@Column(name = "force_password_reset")
	private Boolean forcePasswordReset = false;

	@Column(name = "token_version")
	private Long tokenVersion = 0L;

	public Boolean getServiceEngineer() {
		if (this.serviceEngineer != null) return this.serviceEngineer;
		if (this.isServiceUser != null) return this.isServiceUser;
		return this.serviceManagementUser;
	}

	public void setServiceEngineer(Boolean serviceEngineer) {
		this.serviceEngineer = serviceEngineer;
		this.isServiceUser = serviceEngineer;
		this.serviceManagementUser = serviceEngineer;
	}

	@Transient
	private String confirmPassword;
	@Transient
	private String usrGrpName;
	@Transient
	private StringBuilder totalLogInfo;

	@Transient
	@JsonIgnore
	private PasswordResetToken pass;

	@JsonIgnore
	@ManyToMany(targetEntity = Role.class, fetch = FetchType.EAGER, cascade = { CascadeType.PERSIST, CascadeType.DETACH,
			CascadeType.MERGE, CascadeType.REFRESH })
	@JoinTable(name = "SECUSER_ROLES", joinColumns = { @JoinColumn(name = "SECUSER_ID") }, inverseJoinColumns = {
			@JoinColumn(name = "ROLE_ID") })
	private Set<Role> roles;

}