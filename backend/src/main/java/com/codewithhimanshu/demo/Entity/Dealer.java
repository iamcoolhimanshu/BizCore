package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import java.util.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = false)
public class Dealer extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String email;
	private String category;
	private String map_with_contact_module;
	private String website;
	private String dealer_owner;
	private String city;
	private String map_with_companies_module;
	private String dealer_name;
	private String gl_accouny;
	private String phone;
	private String state;
	private String dealer_status;
	private String street;
	private String country;
	private String zip_code;
	private String product;
	private String status;
	private String company;

	private String store_type;
	private String geo_location;
	private String fulfillment_capability;
	private String pos_terminal_mapping;
	private String operating_hours;
	private String online_store_flag;

	private String dealer_type;
	private String customer_type;

	private String other_business_category;
	private String business_constitution;
	private String dealer_category;

	private String zone;
	private String cp_cluster;

	private String cp_form_copy;
	private String cp_form_copy_original;
	private String cp_agreement_copy;
	private String cp_agreement_copy_original;
}