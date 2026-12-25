package com.codewithhimanshu.PriceList.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.datatype.jsr310.deser.LocalDateDeserializer;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateSerializer;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_price_list")
public class PriceList_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "name", nullable = false, length = 200)
	private String name;

	@Column(name = "description", length = 1000)
	private String description;

	@Column(name = "currency", length = 10)
	private String currency = "INR";

	@JsonProperty("is_active")
	@Column(name = "is_active")
	private Boolean isActive = true;

	@JsonProperty("is_default")
	@Column(name = "is_default")
	private Boolean isDefault = false;

	@JsonProperty("valid_from")
	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
	@JsonSerialize(using = LocalDateSerializer.class)
	@JsonDeserialize(using = LocalDateDeserializer.class)
	@Column(name = "valid_from")
	private LocalDate validFrom;

	@JsonProperty("valid_to")
	@JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
	@JsonSerialize(using = LocalDateSerializer.class)
	@JsonDeserialize(using = LocalDateDeserializer.class)
	@Column(name = "valid_to")
	private LocalDate validTo;

	@JsonProperty("price_list_type")
	@Column(name = "price_list_type", length = 30)
	private String priceListType = "CUSTOMER";

	@JsonProperty("account_id")
	@Column(name = "account_id")
	private Long accountId;

	@JsonProperty("created_by")
	@Column(name = "created_by", length = 100)
	private String createdBy;

	@JsonProperty("updated_by")
	@Column(name = "updated_by", length = 100)
	private String updatedBy;

	@JsonProperty("created_at")
	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@JsonProperty("updated_at")
	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}