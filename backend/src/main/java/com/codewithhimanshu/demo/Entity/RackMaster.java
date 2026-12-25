package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "rack_master")
public class RackMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "warehouse_id", nullable = false)
	private Integer warehouseId;

	@Column(name = "rack_code", nullable = false, length = 50)
	private String rackCode;

	@Column(name = "rack_name", length = 100)
	private String rackName;

	@Column(name = "zone", length = 50)
	private String zone; // AMBIENT | COLD | HAZMAT | BULK

	@Column(name = "row_no")
	private Integer rowNo;

	@Column(name = "max_capacity")
	private Double maxCapacity;

	@Column(name = "capacity_unit", length = 20)
	private String capacityUnit; // KG | UNITS | CBM

	@Column(name = "status", length = 20)
	private String status; // ACTIVE | INACTIVE
}