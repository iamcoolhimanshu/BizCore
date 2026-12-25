package com.codewithhimanshu.demo.Entity;

import lombok.Data;
import javax.persistence.*;
import java.util.Date;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@Entity
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "rn_inv_adjustment")
public class InventoryAdjustment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "reference_number", length = 100)
	private String referenceNumber;

	@Column(name = "adjustment_date")
	private String adjustmentDate;

	@Column(name = "mode", length = 30)
	private String mode; // QUANTITY | VALUE (from lookup: INV_ADJ_MODE)

	@Column(name = "account_name", length = 200)
	private String accountName; // from lookup: INV_ADJ_ACCOUNT

	@Column(name = "reason", length = 200)
	private String reason; // from lookup: INV_ADJ_REASON

	@Column(name = "sku_code", length = 100)
	private String skuCode;

	@Column(name = "quantity")
	private Double quantity;

	@Column(name = "description", length = 500)
	private String description;

	@Column(name = "status", length = 30)
	private String status; // DRAFT | ADJUSTED

	// item-level JSON blob (store as text for simplicity)
	@Column(name = "items_json", columnDefinition = "TEXT")
	private String itemsJson;

	@Column(name = "transaction_subtype", length = 50)
	private String transactionSubtype = "MISC_ISSUE";

	@Column(name = "offset_account_id")
	private Long offsetAccountId;

	@Column(name = "offset_account_code", length = 50)
	private String offsetAccountCode;

	@Column(name = "account_alias_code", length = 60)
	private String accountAliasCode;

	@Column(name = "unit_cost")
	private Double unitCost = 0.0;

	@Column(name = "total_amount")
	private Double totalAmount = 0.0;

	@Column(name = "project_code", length = 100)
	private String projectCode;

	@Column(name = "cost_center", length = 100)
	private String costCenter;

	@Column(name = "supplier_id")
	private Long supplierId;

	@Column(name = "supplier_name", length = 200)
	private String supplierName;

	@Column(name = "accounting_status", length = 10)
	private String accountingStatus;

	@Column(name = "accounting_date")
	private java.time.LocalDate accountingDate;

	@CreationTimestamp
	@Column(name = "CREATED_AT", nullable = false, updatable = false)
	private Date createdAt;

	@UpdateTimestamp
	@Column(name = "UPDATED_AT", nullable = false)
	private Date updatedAt;

	@Column(name = "CREATED_BY", updatable = false)
	private Long createdBy;

	@Column(name = "UPDATED_BY")
	private Long updatedBy;
}
