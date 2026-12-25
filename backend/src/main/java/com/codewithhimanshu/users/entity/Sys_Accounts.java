package com.codewithhimanshu.users.entity;

import java.util.List;

import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.FetchType;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.OneToMany;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.codewithhimanshu.users.entity1.AppUser;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Data
@ToString(exclude = "users")
@EqualsAndHashCode(callSuper = false)
@Entity
@Table(name = "sys_accounts")
public class Sys_Accounts {
	@Id
	@Column(name = "id")
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long account_id;

	@Column(name = "company_name")
	private String companyName;

	@Column(name = "workspace")
	private String workspace;

	@Column(name = "gst_no")
	private String gstNumber;

	private String mobile;
	private String email;

	private String pancard;
	private String working;

	@Column(name = "org_type", length = 500)
	private String org_type;

	@Column(name = "mfg_type", length = 50)
	private String mfgType;

	@Column(name = "mfg_type_id")
	private Long mfgTypeId;

	@Column(name = "location")
	private String location;

	@Column(name = "created_by_account_id")
	private Long createdByAccountId;

	@OneToMany(mappedBy = "Account", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
	@JsonIgnore
	private List<AppUser> users;

}