package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "bin_master")
public class BinMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "rack_id", nullable = false)
	private Integer rackId;

	@Column(name = "warehouse_id", nullable = false)
	private Integer warehouseId;

	@Column(name = "bin_code", nullable = false, length = 50)
	private String binCode;

	@Column(name = "bin_name", length = 100)
	private String binName;

	@Column(name = "shelf_no")
	private Integer shelfNo;

	@Column(name = "max_weight")
	private Double maxWeight;

	@Column(name = "max_volume")
	private Double maxVolume;

	// EMPTY | PARTIALLY_FILLED | FULL | BLOCKED
	@Column(name = "occupancy_status", length = 30)
	private String occupancyStatus;

	@Column(name = "status", length = 20)
	private String status; // ACTIVE | INACTIVE
}