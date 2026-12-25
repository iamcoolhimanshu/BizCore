package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "resource_master")
public class ResourceMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String resourceName;
	private String resourceCode;
	private String resourceType; // doctor | therapist | equipment | bed | staff
	private String specialization;
	private String orgId;
	private String orgName;
	private String facilityId;
	private String facilityName;

	// Availability
	private String workingDays; // Mon,Tue,Wed...
	private String workStart; // "09:00"
	private String workEnd; // "17:00"
	private Integer slotDuration; // minutes per slot
	private Integer maxSlotsPerDay;

	private String status; // active | inactive | on-leave
	private String contactPhone;
	private String qualifications;
	private String remarks;
}