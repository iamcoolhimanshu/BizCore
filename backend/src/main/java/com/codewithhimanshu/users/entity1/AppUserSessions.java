package com.codewithhimanshu.users.entity1;

import java.io.Serializable;
import java.util.Date;

import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.IdClass;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Entity
@Table(name="SEC_USER_SESSIONS")
@IdClass(AppUserSessionsCompositeKey.class)
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
@EqualsAndHashCode
public class AppUserSessions implements Serializable{
	/**
	 * 
	 */
	private static final long serialVersionUID = 1L;
	@Id
	@ManyToOne
	@JoinColumn(name="user_id")
	private AppUser userId;
	@Id
	private String sessionId;
	@Id
	private String clientIp;
	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
	private Date lastAccessDate;
	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
	private Date logintime;
	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
	private Date logouttime;
	private String macid;

	@javax.persistence.Column(name = "user_agent", length = 512)
	private String userAgent;

	@javax.persistence.Column(name = "device_type", length = 60)
	private String deviceType;

	@javax.persistence.Column(name = "os_name", length = 100)
	private String osName;

	@javax.persistence.Column(name = "browser_name", length = 100)
	private String browserName;

	@javax.persistence.Column(name = "location", length = 255)
	private String location;

	@javax.persistence.Column(name = "auth_method", length = 60)
	private String authMethod;

	@javax.persistence.Column(name = "active")
	private Boolean active = true;

	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
	@javax.persistence.Column(name = "revoked_at")
	private Date revokedAt;

	@javax.persistence.Column(name = "revoked_by", length = 150)
	private String revokedBy;

	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
	@javax.persistence.Column(name = "expires_at")
	private Date expiresAt;
}
