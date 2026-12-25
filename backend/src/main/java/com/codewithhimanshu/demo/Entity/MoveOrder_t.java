package com.codewithhimanshu.demo.Entity;

import lombok.Data;
import javax.persistence.*;
import java.util.Date;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@Entity
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "rn_inv_move_order")
public class MoveOrder_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "move_order_no", length = 100)
	private String moveOrderNo;

	@Column(name = "sequence_no", length = 100)
	private String sequenceNo;

	@Column(name = "move_date", length = 30)
	private String moveDate;

	@Column(name = "move_type", length = 100)
	private String moveType;

	@Column(name = "source_location", length = 200)
	private String sourceLocation;

	@Column(name = "destination_location", length = 200)
	private String destinationLocation;

	@Column(name = "status", length = 30)
	private String status;

	@Column(name = "requested_by", length = 200)
	private String requestedBy;

	@Column(name = "approved_by", length = 200)
	private String approvedBy;

	@Column(name = "reason", length = 500)
	private String reason;

	@Column(name = "items_json", columnDefinition = "TEXT")
	private String itemsJson;

	@Column(name = "to_subinventory_id")
	private Long toSubinventoryId;

	@Column(name = "to_locator_id")
	private Long toLocatorId;

	@Column(name = "requestor", length = 200)
	private String requestor;

	@Column(name = "ref_document", length = 100)
	private String refDocument;

	@Column(name = "document_number", length = 100)
	private String documentNumber;

	@Column(name = "mo_creation", length = 100)
	private String moCreation;

	@Column(name = "trolley_number", length = 100)
	private String trolleyNumber;

	@Column(name = "approval_status", length = 30)
	private String approvalStatus = "DRAFT";

	@Column(name = "approval_level")
	private Integer approvalLevel;

	@Column(name = "approval_remarks", length = 500)
	private String approvalRemarks;

	@Column(name = "approved_at")
	private Date approvedAt;

	@CreationTimestamp
	@Column(name = "CREATED_AT", nullable = false, updatable = false)
	private Date createdAt;

	@UpdateTimestamp
	@Column(name = "UPDATED_AT", nullable = false)
	private Date updatedAt;

	@Column(name = "CREATED_BY", updatable = false)
	private Long createdBy;

	@Column(name = "UPDATED_BY")
	private Long updatedBy;
}