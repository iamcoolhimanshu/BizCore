package com.codewithhimanshu.Fees.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_fee_invoice")
public class FeeInvoice_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "invoice_number", unique = true, length = 50)
	private String invoiceNumber;

	@Column(name = "fee_type_id")
	private Long feeTypeId;

	@Column(name = "fee_name", length = 200)
	private String feeName;

	// FRANCHISE | VENDOR | PARTNER
	@Column(name = "entity_type", length = 30)
	private String entityType;

	@Column(name = "entity_id")
	private Long entityId;

	@Column(name = "entity_name", length = 200)
	private String entityName;

	@Column(name = "org_id")
	private Long orgId;

	@Column(name = "amount")
	private Double amount;

	@Column(name = "tax_amount")
	private Double taxAmount = 0.0;

	@Column(name = "total_amount")
	private Double totalAmount;

	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
	@Column(name = "invoice_date")
	private LocalDate invoiceDate;

	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
	@Column(name = "due_date")
	private LocalDate dueDate;

	// PENDING | PAID | OVERDUE | PARTIALLY_PAID | CANCELLED
	@Column(name = "status", length = 30)
	private String status = "PENDING";

	@Column(name = "paid_amount")
	private Double paidAmount = 0.0;

	@Column(name = "payment_date")
	private LocalDate paymentDate;

	@Column(name = "payment_mode", length = 50)
	private String paymentMode;

	@Column(name = "remarks", length = 500)
	private String remarks;

	@Column(name = "period_from")
	private LocalDate periodFrom;

	@Column(name = "period_to")
	private LocalDate periodTo;

	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}