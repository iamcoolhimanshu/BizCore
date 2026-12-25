package com.codewithhimanshu.demo.Entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "offer_coupon_audit_log", indexes = {
		@Index(name = "idx_coupon_audit_coupon_id", columnList = "coupon_id"),
		@Index(name = "idx_coupon_audit_account_id", columnList = "account_id"),
		@Index(name = "idx_coupon_audit_action", columnList = "action"), })
public class CouponAuditLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "coupon_id", nullable = false)
	private Integer couponId;

	@Column(name = "action", length = 20, nullable = false)
	private String action;

	@Column(name = "description", length = 500)
	private String description;

	@Column(name = "actor_user_id")
	private Long actorUserId;

	@Column(name = "actor_name", length = 150)
	private String actorName;

	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}
