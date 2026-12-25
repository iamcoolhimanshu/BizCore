package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "warehouse_master")
public class Warehouse extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "warehouse_name", nullable = false)
	private String warehouseName;

	@Column(name = "warehouse_code", unique = true)
	private String warehouseCode;

	// OWNED | LEASED | 3PL | COLD_STORAGE
	@Column(name = "warehouse_type")
	private String warehouseType;

	@Column(name = "org_id")
	private String orgId;

	@Column(name = "org_name")
	private String orgName;

	// ── Address ───────────────────────────────────────────────────────────────
	@Column(name = "address_line1")
	private String addressLine1;

	@Column(name = "address_line2")
	private String addressLine2;

	@Column(name = "city")
	private String city;

	@Column(name = "state")
	private String state;

	@Column(name = "location")
	private String location;

	@Column(name = "pincode")
	private String pincode;

	@Column(name = "country")
	private String country;

	@Column(name = "region", length = 100)
	private String region;

	@Column(name = "territory", length = 100)
	private String territory;

	// ── Contact ───────────────────────────────────────────────────────────────
	@Column(name = "manager_name")
	private String managerName;

	@Column(name = "contact_phone")
	private String contactPhone;

	@Column(name = "contact_email")
	private String contactEmail;

	// ── Capacity ──────────────────────────────────────────────────────────────
	@Column(name = "total_capacity")
	private Double totalCapacity;

	@Column(name = "used_capacity")
	private Double usedCapacity = 0.0;

	@Column(name = "capacity_unit")
	private String capacityUnit; // SQ_FT | CBM | PALLETS

	@Column(name = "total_racks")
	private Integer totalRacks;

	@Column(name = "total_bins")
	private Integer totalBins;

	@Column(name = "default_allocation_strategy", length = 20)
	private String defaultAllocationStrategy = "FIFO";

	// ── Status ────────────────────────────────────────────────────────────────
	@Column(name = "status")
	private String status; // ACTIVE | INACTIVE | MAINTENANCE

	@Column(name = "gst_no", length = 30)
	private String gstNo;

	@Column(name = "remarks", columnDefinition = "TEXT")
	private String remarks;
}