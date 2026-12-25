package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "complaint_ticket")
public class ComplaintTicket extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String ticket_ref; // TKT-XXXX
	private String customer_name;
	private String contact_id; // FK to Contact
	private String issue_summary;
	private String category; // Billing / Shipping / Tech / Loyalty / Product / Other
	private String status; // Open / Assigned / Escalated / Resolved / Closed
	private String priority; // High / Medium / Low
	private String sla_hours; // SLA target e.g. "48h"
	private String sla_due; // ISO datetime string
	private String assigned_agent;
	private String return_ref; // Linked RET-XXXX if applicable
	private String resolution_notes;

	// ── Reference Document (Invoice or Sales Order) ──────────────────────────
	private String ref_doc_type; // "Invoice" | "SalesOrder" | null
	private String ref_doc_id; // ID of the linked Invoice / SalesOrder
	private String ref_doc_number; // Display label: invoice number or SO subject
}