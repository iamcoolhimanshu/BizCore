package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class Leads extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String middle_name;
	private String company;
	@Column(columnDefinition = "TEXT")
	private String products;
	private String email;

	@Column(columnDefinition = "TEXT")
	private String address;
	private String lead_scale;
	private String first_name;
	private String industry;
	private double exchange_rate;
	private String phone;
	private String currency;
	private String street;
	private boolean email_opt_out;
	private String website;
	private String lead_owner;
	private String mobile;
	private String last_name;
	private String dealer_assigned;
	private String lead_source;
	private String secondary_email;

	@Column(name = "lead_status", length = 50)
	private String status;

	@Column(name = "jib_title", length = 100)
	private String job_title;

	@Column(name = "zip_code_", length = 20)
	private String zip_code;

	@Column(name = "phone_1", length = 50)
	private String phone1;

	@Column(name = "source_bane", length = 100)
	private String source_name;

	@Column(name = "status_modification_date", length = 50)
	private String status_mod_date;

	@Column(name = "lead_name", length = 255)
	@JsonProperty("lead_name")
	private String leadName;

	@Column(length = 20)
	private String salutation;

	@Column(length = 100)
	private String sub_products;

	@Column(length = 50)
	private String bant;

	@Column(length = 100)
	private String title;

	@Column(name = "description_", columnDefinition = "TEXT")
	private String description_;

	@Column(name = "currency_source", length = 20)
	private String currency_source = "DEFAULT";

	@Column(length = 100)
	private String b2c_lead_source;

	@Column(length = 50)
	private String intent_type;

	@Column(length = 10)
	private String walk_in_flag;

	@Column(length = 100)
	private String identified_at_pos;

	@Column(length = 100)
	private String conversion_target;

	@Column(name = "sequence_no", length = 100)
	private String sequenceNo;

	@Column(length = 10)
	private String gender;

	@Column(length = 50)
	private String lead_type;

	@Column(length = 50)
	private String request_type;

	@Column(length = 50)
	private String whatsapp;

	@Column(length = 10)
	private String phone_ext;

	@Column(length = 50)
	private String annual_revenue;

	@Column(length = 50)
	private String no_of_employees;

	@Column(length = 100)
	private String market_segment;

	@Column(length = 100)
	private String state;

	@Column(length = 100)
	private String country;

	@Column(length = 100)
	private String territory;

	@Column(length = 50)
	private String fax;

	@Column(name = "qualification_status", length = 50)
	private String qualification_status;

	@Column(length = 100)
	private String qualified_by;

	@Column(length = 50)
	private String qualified_on;

	@Column(name = "geo_country_id")
	private Long geoCountryId;

	@Column(name = "geo_country_name", columnDefinition = "TEXT")
	private String geoCountryName;

	@Column(name = "geo_state_id")
	private Long geoStateId;

	@Column(name = "geo_state_name", columnDefinition = "TEXT")
	private String geoStateName;

	@Column(name = "geo_region_id")
	private Long geoRegionId;

	@Column(name = "geo_region_name", columnDefinition = "TEXT")
	private String geoRegionName;

	@Column(name = "geo_district_id")
	private Long geoDistrictId;

	@Column(name = "geo_district_name", columnDefinition = "TEXT")
	private String geoDistrictName;

	@Column(name = "geo_city_id")
	private Long geoCityId;

	@Column(name = "geo_city_name", columnDefinition = "TEXT")
	private String geoCityName;

	@Column(name = "geo_area_id")
	private Long geoAreaId;

	@Column(name = "geo_area_name", columnDefinition = "TEXT")
	private String geoAreaName;

	@Column(name = "geo_territory_id")
	private Long geoTerritoryId;

	@Column(name = "geo_territory_name", columnDefinition = "TEXT")
	private String geoTerritoryName;

	@Column(name = "geo_route_id")
	private Long geoRouteId;

	@Column(name = "geo_route_name", columnDefinition = "TEXT")
	private String geoRouteName;

	@Column(name = "business_unit", length = 100)
	private String business_unit;

	@Column(name = "lead_category", length = 50)
	private String lead_category;

	@Column(name = "parent_company", length = 255)
	private String parent_company;

	@Column(name = "company_size", length = 50)
	private String company_size;

	@Column(name = "number_of_locations")
	private Integer number_of_locations;

	@Column(name = "company_website", length = 255)
	private String company_website;

	@Column(name = "gst_tax_id", length = 50)
	private String gst_tax_id;

	@Column(name = "linkedin_company_page", columnDefinition = "TEXT")
	private String linkedin_company_page;

	@Column(name = "headquarters_location", length = 255)
	private String headquarters_location;

	@Column(name = "business_type", length = 100)
	private String business_type;

	@Column(name = "primary_contact_name", length = 255)
	private String primary_contact_name;

	@Column(name = "primary_contact_designation", length = 100)
	private String primary_contact_designation;

	@Column(name = "primary_contact_mobile", length = 50)
	private String primary_contact_mobile;

	@Column(name = "primary_contact_email", length = 255)
	private String primary_contact_email;

	@Column(name = "decision_maker_name", length = 255)
	private String decision_maker_name;

	@Column(name = "decision_maker_role", length = 100)
	private String decision_maker_role;

	@Column(name = "decision_maker_influence", length = 50)
	private String decision_maker_influence;

	@Column(name = "buying_committee", columnDefinition = "TEXT")
	private String buying_committee;

	@Column(name = "existing_customer", length = 10)
	private String existing_customer;

	@Column(name = "existing_vendor", length = 10)
	private String existing_vendor;

	@Column(name = "competitor_in_use", length = 255)
	private String competitor_in_use;

	@Column(name = "current_solution", columnDefinition = "TEXT")
	private String current_solution;

	@Column(name = "contract_renewal_date", length = 50)
	private String contract_renewal_date;

	@Column(name = "account_owner", length = 255)
	private String account_owner;

	@Column(name = "strategic_account", length = 10)
	private String strategic_account;

	@Column(name = "marketing_source", length = 100)
	private String marketing_source;

	@Column(name = "marketing_campaign", length = 255)
	private String marketing_campaign;

	@Column(name = "marketing_medium", length = 100)
	private String marketing_medium;

	@Column(name = "utm_source", length = 255)
	private String utm_source;

	@Column(name = "utm_campaign", length = 255)
	private String utm_campaign;

	@Column(name = "referral_partner", length = 255)
	private String referral_partner;

	@Column(name = "event_name", length = 255)
	private String event_name;

	@Column(name = "interested_product", length = 255)
	private String interested_product;

	@Column(name = "product_quantity")
	private Integer product_quantity;

	@Column(name = "estimated_deal_value", length = 50)
	private String estimated_deal_value;

	@Column(name = "expected_users")
	private Integer expected_users;

	@Column(name = "use_case", columnDefinition = "TEXT")
	private String use_case;

	@Column(name = "product_priority", length = 50)
	private String product_priority;

	@Column(name = "lead_score")
	private Integer lead_score;

	@Column(name = "lead_score_label", length = 50)
	private String lead_score_label;

	@Column(name = "tender_number", length = 100)
	private String tender_number;

	@Column(name = "rfp_rfq_number", length = 100)
	private String rfp_rfq_number;

	@Column(name = "procurement_stage", length = 100)
	private String procurement_stage;

	@Column(name = "compliance_requirement", columnDefinition = "TEXT")
	private String compliance_requirement;

	@Column(name = "sla_requirement", columnDefinition = "TEXT")
	private String sla_requirement;

	@Column(name = "implementation_timeline", length = 100)
	private String implementation_timeline;

	@Column(name = "competitor", length = 255)
	private String competitor;

	@Column(name = "pain_points", columnDefinition = "TEXT")
	private String pain_points;

	@Column(name = "business_challenges", columnDefinition = "TEXT")
	private String business_challenges;

	@Column(name = "proposed_solution", columnDefinition = "TEXT")
	private String proposed_solution;

	@Column(name = "intel_notes", columnDefinition = "TEXT")
	private String intel_notes;

	@Column(name = "lead_priority", length = 20)
	private String lead_priority;

	@Column(name = "lead_rating", length = 20)
	private String lead_rating;

	@Column(name = "follow_up_date", length = 50)
	private String follow_up_date;

	@Column(name = "next_action", columnDefinition = "TEXT")
	private String next_action;

	@Column(name = "last_contact_date", length = 50)
	private String last_contact_date;

	@Column(name = "expected_close_date", length = 50)
	private String expected_close_date;

	@Column(name = "sales_region", length = 100)
	private String sales_region;

	@Column(name = "ai_summary", columnDefinition = "TEXT")
	private String ai_summary;

	@Column(name = "ai_summarized_at")
	private LocalDateTime ai_summarized_at;
}