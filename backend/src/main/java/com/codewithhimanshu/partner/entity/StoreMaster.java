package com.codewithhimanshu.partner.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "store_master")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class StoreMaster {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "store_id", unique = true)
	private String storeId;

	@Column(name = "store_code", unique = true)
	private String storeCode;

	@Column(name = "store_name")
	private String storeName;

	@Column(name = "store_type")
	private String storeType;

	@Column(name = "owner_name")
	private String ownerName;

	@Column(name = "contact_person")
	private String contactPerson;

	@Column(name = "mobile_number")
	private String mobileNumber;

	private String email;
	private String address;
	private String city;
	private String state;
	private String pincode;

	@Column(name = "gps_latitude")
	private Double gpsLatitude;

	@Column(name = "gps_longitude")
	private Double gpsLongitude;

	private String territory;

	@Column(name = "beat_name")
	private String beatName;

	@Column(name = "opening_date")
	private String openingDate;

	@Column(name = "gst_number")
	private String gstNumber;

	private String status;
	@Column(columnDefinition = "TEXT")
	private String notes;

	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	@Column(name = "created_by")
	private Long createdBy;

	@Column(name = "updated_by")
	private Long updatedBy;

	@PrePersist
	protected void onCreate() {
		createdAt = LocalDateTime.now();
		updatedAt = LocalDateTime.now();
		if (status == null)
			status = "Active";
	}

	@PreUpdate
	protected void onUpdate() {
		updatedAt = LocalDateTime.now();
	}
}