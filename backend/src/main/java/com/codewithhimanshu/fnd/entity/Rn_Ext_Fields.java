package com.codewithhimanshu.fnd.entity;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

import lombok.Data;

@Data
@Entity
@Table(name = "RN_EXT_FIELD_T")
public class Rn_Ext_Fields extends Rn_Who_Columns {
	/**
	 * 
	 */
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "ID")
	private int id;

	@Column(name = "TYPE")
	private String type;

	@Column(name = "FIELD_NAME")
	private String field_name;

	@Column(name = "MAPPING")
	private String mapping;

	@Column(name = "DATA_TYPE")
	private String data_type;

	@Column(name = "FORM_CODE")
	private String form_code;

	@Column(name = "IS_ACTIVE")
	private boolean isActive;
	
	@Column(name = "ACCOUNT_ID")
	private long account_id;
}

