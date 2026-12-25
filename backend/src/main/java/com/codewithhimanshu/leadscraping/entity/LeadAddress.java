package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "lead_address")
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadAddress {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long addressId;

	@Column(name = "lead_id", nullable = false)
	private Integer leadId;

	@Column(name = "address_type", length = 30)
	private String addressType = "PRIMARY"; // PRIMARY, BILLING, SHIPPING, OTHER

	@Column(name = "address_line1", length = 500)
	private String addressLine1;

	@Column(name = "address_line2", length = 500)
	private String addressLine2;

	@Column(name = "city", length = 150)
	private String city;

	@Column(name = "state", length = 150)
	private String state;

	@Column(name = "country", length = 150)
	private String country;

	@Column(name = "pincode", length = 20)
	private String pincode;

	@Column(name = "latitude")
	private Double latitude;

	@Column(name = "longitude")
	private Double longitude;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}
