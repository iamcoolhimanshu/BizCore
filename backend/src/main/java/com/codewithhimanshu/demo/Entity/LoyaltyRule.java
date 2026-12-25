package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "loyalty_rule")
public class LoyaltyRule extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String rule_name;
	@Column(columnDefinition = "TEXT")
	private String rule_description;
	private String rule_category;
	private Integer rule_priority;
	private String status;
	private String effective_date;
	private String expiry_date;

	@Column(name = "rule_trigger")
	private String trigger;

	private String logic;

	@Column(columnDefinition = "TEXT")
	private String conditions_json;

	@Column(columnDefinition = "TEXT")
	private String actions_json;
}