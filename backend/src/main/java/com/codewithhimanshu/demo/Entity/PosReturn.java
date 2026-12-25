package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "pos_return")
public class PosReturn extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String return_ref; // RET-XXXX
	private String original_bill_ref; // linked original sale
	private Integer original_transaction_id;

	private String return_type; // Return / Refund / Exchange
	private String refund_mode; // Cash / Card / UPI / Wallet / Store Credit

	// Customer
	private String customer_name;
	private String customer_phone;

	// Items returned
	@Column(columnDefinition = "TEXT")
	private String returned_items_json; // [{product_id, name, qty, unit_price, reason}]

	@Column(columnDefinition = "TEXT")
	private String exchange_items_json;

	private Double return_sub_total;
	private Double return_tax;
	private Double refund_amount; // actual money refunded
	private Double exchange_difference; // + or - if exchanged for diff value

	private String status; // Pending / Approved / Rejected / Completed
	private String reason;
	private String cashier_name;
	private String processed_at; // ISO datetime

	private String notes;
}