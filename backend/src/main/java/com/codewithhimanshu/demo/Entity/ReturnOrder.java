package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "b2b_return_order")
public class ReturnOrder extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String return_order_ref;
	private String original_so_ref;
	private String original_invoice_ref;
	private String po_number;

	private Integer leadId;
	private Integer dealId;
	private Long salesOrderId;
	private Long invoiceId;
	private String sourceDocument; // "STANDALONE" | "DEAL_FLOW" | "LEAD_FLOW"

	private String currency_code; // e.g. "USD"
	private Double exchange_rate; // rate locked at return-order creation
	private String currency_source; // "DEFAULT" | "SO" | "INVOICE" | "OVERRIDE"
	private Double base_amount; // credit_amount in system base currency

	private String company_name;
	private String contact_name;
	private String contact_id;
	private String company_id;
	private String deal_owner;

	private String return_type;
	private String return_reason;
	private String return_category;

	@Column(columnDefinition = "TEXT")
	private String items_json;

	private Double sub_total;
	private Double tax_amount;
	private Double credit_amount;

	private Double discount_amount;
	private Double adjustment_amount;
	private Double grand_total;

	private String resolution_type;
	private String refund_mode;
	private String replacement_so_ref;

	private String pickup_required;
	private String pickup_address;
	private String courier_name;
	private String tracking_number;
	private String expected_pickup_date;

	private String status;
	private String priority;
	private String approved_by;
	private String approval_date;
	private String sla_due;
	private String rejection_reason;

	@Column(columnDefinition = "TEXT")
	private String internal_notes;

	@Column(columnDefinition = "TEXT")
	private String customer_remarks;

	private String credit_note_ref;
	private String credit_note_date;
	private String finance_approved;

	@Column(name = "sequence_no", length = 100)
	private String sequenceNo;
}