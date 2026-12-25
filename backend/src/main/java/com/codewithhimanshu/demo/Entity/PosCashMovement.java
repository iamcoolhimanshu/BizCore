package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "pos_cash_movement")
public class PosCashMovement extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;
	private Integer shift_id;
	private String shift_ref;
	private String pos_terminal_id;

	private String movement_type;
	private Double amount;
	private String reason;
	private String cashier_name;
	private String notes;
}