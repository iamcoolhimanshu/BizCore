package com.codewithhimanshu.users.entity1;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class Registration {

	private String first_name;
	private String last_name;
	private Long mob_no;
	private String email;
	private Long account_id;
	private Long accountId;

	public Long getAccount_id() {
		return account_id != null ? account_id : accountId;
	}

	public void setAccount_id(Long account_id) {
		this.account_id = account_id;
		if (this.accountId == null) {
			this.accountId = account_id;
		}
	}

	public void setAccountId(Long accountId) {
		this.accountId = accountId;
		if (this.account_id == null) {
			this.account_id = accountId;
		}
	}

	private Long usrGrpId;

	private String new_password;

	private String confirm_password;
	private String accesstype;

	private String level;
	private Long roleMasterId;
	private String department;
	private Long supplierId;
	private Boolean isSupplier;
	private Long dealerId;
	private Boolean isDealer;
	private Boolean serviceEngineer;
	private Boolean isServiceUser;
	private Boolean isDeliveryBoy;
	private Long deliveryBoyId;

	private Long report_to;
	private Long reportTo;

	private String dealerEntityName;
	private String dealerGstNo;
	private Long dealerPrincipalCompanyId;
	private String dealerPrincipalCompanyName;

	private Long serviceSupervisorId;
	private String serviceSupervisorName;
	private Long serviceFranchiseeId;
	private String serviceFranchiseeName;
	private String serviceBaseLocation;

	public Long getReportTo() {
		return reportTo != null ? reportTo : report_to;
	}

	@JsonProperty("name")
	public void setName(String name) {
		if (name != null && !name.isEmpty()) {
			String[] parts = name.trim().split(" ", 2);
			this.first_name = parts[0];
			if (parts.length > 1)
				this.last_name = parts[1];
		}
	}

	@JsonProperty("password")
	public void setPassword(String password) {
		this.new_password = password;
	}

	@JsonProperty("confirm")
	public void setConfirm(String confirm) {
		this.confirm_password = confirm;
	}
}