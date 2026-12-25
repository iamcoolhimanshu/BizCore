package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "pos_inventory_transaction")
public class PosInventoryTransaction extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private Integer product_id;
	private String product_name;
	private String product_code;
	private String barcode;
	private String transaction_type;

	private Integer qty_before;
	private Integer qty_change;
	private Integer qty_after;

	private String reference_type;
	private String reference_ref;
	private Integer reference_id;

	private String cashier_name;
	private String pos_terminal_id;
	private String notes;

}