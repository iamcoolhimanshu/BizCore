package com.codewithhimanshu.users.entity1;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class AppUserDto {
	private Long userId;
	private String username;
	private String userPassw;
	private String title;
	private String shortName;
	private String fullName;
	private String status;

	private String positionCodeId;
	private String departmentCodeId;
	private Long usrGrpId;
	private Long customerId;
	private String email;
	private String notification;
	private Long mob_no;
	private boolean active;
	private String country;
	private String level;
	private Long roleMasterId;
	private String department;
	private Long supplierId;

	@JsonProperty("isSupplier")
	private Boolean isSupplier;

	private Long dealerId;

	@JsonProperty("isDealer")
	private Boolean isDealer;

	@JsonProperty("serviceEngineer")
	private Boolean serviceEngineer;

	@JsonProperty("isServiceUser")
	private Boolean isServiceUser;

	@JsonProperty("isDeliveryBoy")
	private Boolean isDeliveryBoy;

	private Long deliveryBoyId;

	private Long report_to;
	private Long reportTo;

	public Long getReportTo() {
		return reportTo != null ? reportTo : report_to;
	}

	public void setReport_to(Long report_to) {
		this.report_to = report_to;
		if (this.reportTo == null) {
			this.reportTo = report_to;
		}
	}

	public void setReportTo(Long reportTo) {
		this.reportTo = reportTo;
	}

	private String dealerEntityName;
	private String dealerGstNo;
	private Long dealerPrincipalCompanyId;
	private String dealerPrincipalCompanyName;

	private Long serviceSupervisorId;
	private String serviceSupervisorName;
	private Long serviceFranchiseeId;
	private String serviceFranchiseeName;
	private String serviceBaseLocation;
}