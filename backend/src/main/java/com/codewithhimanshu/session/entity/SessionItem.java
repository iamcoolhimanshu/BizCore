package com.codewithhimanshu.session.entity;

import java.util.List;

import lombok.Data;

@Data
public class SessionItem {
	private String token;
	private Long userId;
	private String fullname;
	private String username;
	private String email;
	private String firstName;
	private List<String> roles;

	private Long accountId;
	private String shortName;
	private String roleName;

	private String companyName;
	private String workspace;

	private boolean superAdmin;

	// Org type (crm_mode) — e.g. "B2B", "B2B,Marketing" — drives sidebar module visibility
	private String orgType;

	private Boolean isSupplier;
	private Long supplierId;
	private Boolean isDealer;
	private Long dealerId;
	private Boolean isDeliveryBoy;
	private Long deliveryBoyId;
}