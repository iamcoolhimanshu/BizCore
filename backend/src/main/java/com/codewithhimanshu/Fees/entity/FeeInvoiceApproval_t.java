package com.codewithhimanshu.Fees.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_fee_invoice_approval")
public class FeeInvoiceApproval_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	/** FK → rn_fee_invoice.id */
	@Column(name = "invoice_id", nullable = false)
	private Long invoiceId;

	/** Denormalised invoice number for quick display */
	@Column(name = "invoice_number", length = 50)
	private String invoiceNumber;

	@Column(name = "approval_status", length = 30, nullable = false)
	private String approvalStatus = "PENDING_APPROVAL";

	/** User/role who submitted this invoice for approval */
	@Column(name = "submitted_by", length = 200)
	private String submittedBy;

	@Column(name = "submitted_at")
	private LocalDateTime submittedAt;

	/** User who took the approval action */
	@Column(name = "actioned_by", length = 200)
	private String actionedBy;

	@Column(name = "actioned_at")
	private LocalDateTime actionedAt;

	/** APPROVE | REJECT | RETURN | CANCEL */
	@Column(name = "action_taken", length = 30)
	private String actionTaken;

	/** Mandatory comment when rejecting/returning */
	@Column(name = "comments", length = 1000)
	private String comments;

	/** Revision counter — increments on each re-submission after rejection */
	@Column(name = "revision")
	private Integer revision = 1;

	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}