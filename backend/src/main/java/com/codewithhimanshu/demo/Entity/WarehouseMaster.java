package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "warehouse_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class WarehouseMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "warehouse_code", unique = true)
	private String warehouseCode;

	@Column(name = "warehouse_name")
	private String warehouseName;

	@Column(columnDefinition = "TEXT")
	private String address;

	private String city;
	private String state;
	private String country;
	private String pincode;

	@Column(name = "capacity_sqft")
	private Integer capacitySqft;

	@Column(name = "manager_name")
	private String managerName;

	@Column(name = "manager_phone")
	private String managerPhone;

	private String status;
}