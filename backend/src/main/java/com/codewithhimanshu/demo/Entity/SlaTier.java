package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "sla_tier")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SlaTier extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "tier_code", unique = true)
	private String tierCode;

	@Column(name = "tier_name")
	private String tierName;

	@Column(name = "response_time_hrs")
	private Integer responseTimeHrs;

	@Column(name = "resolution_time_hrs")
	private Integer resolutionTimeHrs;

	private String status;

	@com.fasterxml.jackson.annotation.JsonProperty("responseTime")
	public Integer getResponseTime() {
		return responseTimeHrs;
	}

	@com.fasterxml.jackson.annotation.JsonProperty("responseTime")
	public void setResponseTime(Integer responseTime) {
		this.responseTimeHrs = responseTime;
	}

	@com.fasterxml.jackson.annotation.JsonProperty("resolutionTime")
	public Integer getResolutionTime() {
		return resolutionTimeHrs;
	}

	@com.fasterxml.jackson.annotation.JsonProperty("resolutionTime")
	public void setResolutionTime(Integer resolutionTime) {
		this.resolutionTimeHrs = resolutionTime;
	}
}