package com.codewithhimanshu.users.entity1;

import java.io.Serializable;
import java.util.Date;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Index;
import javax.persistence.PrePersist;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
	name = "sec_enterprise_audit_logs",
	indexes = {
		@Index(name = "idx_audit_user_ts", columnList = "user_id, event_timestamp"),
		@Index(name = "idx_audit_acc_ts", columnList = "account_id, event_timestamp"),
		@Index(name = "idx_audit_module", columnList = "module_name"),
		@Index(name = "idx_audit_action", columnList = "action_type")
	}
)
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class EnterpriseAuditLog implements Serializable {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "audit_id")
	private Long auditId;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "user_id")
	private Long userId;

	@Column(name = "user_name", length = 200)
	private String userName;

	@Column(name = "actor_user_id")
	private Long actorUserId;

	@Column(name = "actor_user_name", length = 200)
	private String actorUserName;

	@Column(name = "action_type", length = 80, nullable = false)
	private String actionType;

	@Column(name = "module_name", length = 80, nullable = false)
	private String moduleName;

	@Column(name = "record_reference", length = 160)
	private String recordReference;

	@Column(name = "record_id", length = 100)
	private String recordId;

	@Column(name = "previous_value", columnDefinition = "TEXT")
	private String previousValue;

	@Column(name = "new_value", columnDefinition = "TEXT")
	private String newValue;

	@Column(name = "ip_address", length = 100)
	private String ipAddress;

	@Column(name = "device_info", length = 300)
	private String deviceInfo;

	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
	@Temporal(TemporalType.TIMESTAMP)
	@Column(name = "event_timestamp", nullable = false, updatable = false)
	private Date timestamp;

	@Column(name = "action_result", length = 20, nullable = false)
	private String actionResult; // SUCCESS or FAILED

	@Column(name = "failure_reason", length = 500)
	private String failureReason;

	@PrePersist
	protected void onCreate() {
		if (this.timestamp == null) {
			this.timestamp = new Date();
		}
		if (this.actionResult == null) {
			this.actionResult = "SUCCESS";
		}
	}
}
