package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import java.math.BigDecimal;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class Company extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	
	private Integer id;
	private String company_name;
	private String company_code;
	private String company_type;
	private String registration_number;
	private String gst_number;
	private String pan_number;
	private String company_email;
	private String phone;
	private String alternate_phone;
	private String website;
	private String industry_type;
	private String status;

	private String address_line1;
	private String address_line2;
	private String landmark;
	private String billing_city;
	private String billing_state;
	private String billing_country;
	private String pincode;

	private String billing_street;
	private String billing_code;

	private String contact_person_name;
	private String contact_person_role;
	private String contact_person_email;
	private String contact_person_phone;

	private String tax_configuration;
	@Column(precision = 10, scale = 2)
	private BigDecimal tds_percentage;
	private Boolean tds_applicable;

	@Column(precision = 15, scale = 2)
	private BigDecimal credit_limit;
	private String currency_type;
	private String payment_terms;
	private String preferred_payment_mode;
	private String payment_collection_type;
	private String billing_cycle;
	private Integer payment_due_days;
	private Boolean late_fee_applicable;
	@Column(precision = 5, scale = 2)
	private BigDecimal late_fee_percentage;
	private Boolean discount_eligibility;
	private String discount_scheme;

	private String bank_account_name;
	private String bank_name;
	private String account_number;
	private String ifsc_code;
	private String branch_name;
	private String upi_id;
	private String qr_code;
	private String cheque_holder_name;
	private Integer cheque_clearance_days;

	private Boolean billing_same_as_company;
	@Column(columnDefinition = "TEXT")
	private String shipping_address;
	private String invoice_prefix;

	private String company_logo;
	private String agreement_document;
	@Column(columnDefinition = "TEXT")
	private String notes;

	private String company_owner;
	private String sap_customer_name;
	private String sap_customer_code;
	private String products_;
	private String description;

	// Calendar & Timezone Configuration (persisted in rn_company_calendar_mapping to avoid MySQL row-size limit on company)
	@Transient
	private Long default_holiday_calendar_id;
	@Transient
	private String default_holiday_calendar_name;
	@Transient
	private Long default_location_calendar_id;
	@Transient
	private String default_location_calendar_name;
	@Transient
	private String calendar_applicability;
	@Transient
	private String time_zone;

	@com.fasterxml.jackson.annotation.JsonProperty("product")
	public void setProduct(String product) {
		this.products_ = product;
	}
}