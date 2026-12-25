package com.codewithhimanshu.demo.Entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import javax.persistence.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class Deals extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String deal_owner;
	private String per_unit_cost;
	private String description;
	private String campaign_source;
	private String priority;
	private String pipline;
	private double amount;
	private String product;
	private String quantity;
	private String lead_scale;
	private String manager;
	private String closing_date;
	private String sap_customer_code;
	private String contact_name;
	private String reason_for_lost;
	private String deal_name;

	@Column(name = "exchange_rate", precision = 18, scale = 6)
	private java.math.BigDecimal exchange_rate;

	@Column(name = "currency_source", length = 20)
	private String currency_source = "DEFAULT";

	@Column(name = "base_amount", precision = 18, scale = 2)
	private java.math.BigDecimal base_amount;

	private String dealer_assigned;
	private String currency;
	private String lead_source;
	private String stage;
	private String company_name;
	private String secondary_contacts;
	private String current_stage_name;
	private String current_stage_code;

	@Column(columnDefinition = "TEXT")
	private String pipeline_snapshot_json;

	private Integer current_stage_index;
	private Integer total_stages;

	@JsonProperty("isWon")
	@Column(name = "is_won")
	private Boolean won;

	@JsonProperty("isLost")
	@Column(name = "is_lost")
	private Boolean lost;

	@JsonProperty("isClosed")
	@Column(name = "is_closed")
	private Boolean closed;

	@Column(name = "sequence_no", length = 100)
	private String sequenceNo;

	private String opportunity_from;
	private String opportunity_type;
	private String prospect_name;

	@Column(name = "probability_pct")
	private Double probability;

	private String territory;
	private String no_of_employees;
	private String industry;
	private String market_segment;
	private String city;
	private String annual_revenue;
	private String fax;

	private String contact_email;
	private String contact_phone;
	private String designation;

	private String address_street1;
	private String address_street2;
	private String address_city;
	private String address_state;
	private String address_country;
	private String address_pincode;

	@Column(name = "opportunity_amount", precision = 18, scale = 2)
	private java.math.BigDecimal opportunity_amount;

	private String whatsapp;
	private String expected_closing_date;

	@Column(name = "business_unit", length = 200)
	private String business_unit;

	@Column(name = "ai_summary", columnDefinition = "TEXT")
	private String ai_summary;

	@Column(name = "ai_summarized_at")
	private java.time.LocalDateTime ai_summarized_at;

	@JsonProperty("dealName")
	public void setDealName(String dealName) {
		this.deal_name = dealName;
	}

	@JsonProperty("companyName")
	public void setCompanyName(String companyName) {
		this.company_name = companyName;
	}

	@JsonProperty("contactName")
	public void setContactName(String contactName) {
		this.contact_name = contactName;
	}

	@JsonProperty("dealOwner")
	public void setDealOwner(String dealOwner) {
		this.deal_owner = dealOwner;
	}
}