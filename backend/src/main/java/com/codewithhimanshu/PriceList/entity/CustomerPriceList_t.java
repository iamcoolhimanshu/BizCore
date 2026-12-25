package com.codewithhimanshu.PriceList.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_customer_price_list")
public class CustomerPriceList_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "price_list_id", nullable = false)
	private Long priceListId;

	@Column(name = "customer_id", nullable = false)
	private Long customerId;

	@Column(name = "customer_name", length = 200)
	private String customerName;

	@Column(name = "priority")
	private Integer priority = 1;

	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}