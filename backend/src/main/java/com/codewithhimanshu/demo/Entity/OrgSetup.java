package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "org_setup")
public class OrgSetup extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String crm_mode;

	private String enable_pos;
	private String enable_loyalty;
	private String enable_household;
	private String enable_webshop;
	private String enable_abm;
	private String enable_price_lists;

	private String enable_campaigns;
	private String enable_inventory;
	private String enable_sfa;
	private String enable_cart;

	@Column(columnDefinition = "TEXT")
	private String approvalConfigJson;
}