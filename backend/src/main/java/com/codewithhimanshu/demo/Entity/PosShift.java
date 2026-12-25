package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "pos_shift")
public class PosShift extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String shift_ref; // SHIFT-XXXX
	private String pos_terminal_id;
	private String cashier_name;
	private String shift_name; // Morning / Afternoon / Night

	// Opening
	private Double opening_cash;
	private String opened_at;

	// Closing
	private Double closing_cash_expected;
	private Double closing_cash_actual;
	private Double cash_difference; // actual - expected
	private String closed_at;

	// Summary
	private Integer total_transactions;
	private Double total_sales;
	private Double total_returns;
	private Double net_sales;

	// Cash movements (In/Out)
	@Column(columnDefinition = "TEXT")
	private String cash_movements_json; // [{type:'in'|'out', amount, reason, at}]

	private String status; // Open / Closed
	private String notes;
}