package com.codewithhimanshu.users.entity1;

import java.io.Serializable;
import java.util.Date;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Index;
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
	name = "sec_user_login_events",
	indexes = {
		@Index(name = "idx_login_evt_user_time", columnList = "user_id, login_timestamp"),
		@Index(name = "idx_login_evt_acc_time", columnList = "account_id, login_timestamp")
	}
)
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class UserLoginEvent implements Serializable {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "user_id")
	private Long userId;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "user_name", length = 200)
	private String userName;

	@Column(name = "email", length = 200)
	private String email;

	@Column(name = "ip_address", length = 100)
	private String ipAddress;

	@Column(name = "device_type", length = 60)
	private String deviceType;

	@Column(name = "os_name", length = 100)
	private String osName;

	@Column(name = "browser_name", length = 100)
	private String browserName;

	@Column(name = "user_agent", length = 512)
	private String userAgent;

	@Column(name = "location", length = 255)
	private String location;

	@Column(name = "auth_method", length = 60)
	private String authMethod;

	@Column(name = "status", length = 20, nullable = false)
	private String status; // SUCCESS or FAILED

	@Column(name = "failure_reason", length = 255)
	private String failureReason;

	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
	@Temporal(TemporalType.TIMESTAMP)
	@Column(name = "login_timestamp", nullable = false)
	private Date loginTimestamp;
}
