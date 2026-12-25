package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "pos_held_sale")
public class HeldSale extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String hold_ref; // HOLD-101, HOLD-102
	private String pos_terminal_id;
	private String cashier_name;
	private String shift;

	// Customer
	private String customer_name;
	private String customer_phone;
	private String loyalty_id;

	// Cart snapshot
	@Column(columnDefinition = "TEXT")
	private String items_json; // full cart JSON

	private Integer item_count;
	private Double sub_total;
	private Double tax_amount;
	private Double grand_total;

	// Coupon/discount state
	private String coupon_code;
	private Double coupon_discount;
	private Double bill_discount;

	private String status; // Held / Resumed
	private String held_at; // ISO datetime
	private String notes;
}