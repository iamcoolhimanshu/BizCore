package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "voucher")
public class Voucher extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String voucher_name;
	private String voucher_code;
	private String discount_type;
	private String discount_value;

	private String eligibility_type;
	private String eligibility_value;
	private String min_spend;

	private String expiry_date;

	private String status;
	private Integer issued_count;
	private Integer redeemed_count;
}