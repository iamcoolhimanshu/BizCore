package com.codewithhimanshu.userDTO;

import java.util.List;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Data
@ToString(exclude="users")
@EqualsAndHashCode(callSuper=false)
public class Sys_Accounts {
	private Long id;

	private String companyName;

	private String workspace;

	private String gstNumber;
	
	private String org_type;

	private String mfgType;
	
	private List<User> users;

}
