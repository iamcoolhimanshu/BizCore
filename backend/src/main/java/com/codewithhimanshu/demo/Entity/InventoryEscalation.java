package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDateTime;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "inventory_escalation")
public class InventoryEscalation {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "escalation_type", nullable = false, length = 50)
	private String escalationType;

	@Column(name = "severity", length = 20)
	private String severity; // LOW | MEDIUM | HIGH | CRITICAL

	@Column(name = "inventory_id")
	private Long inventoryId;

	@Column(name = "allocation_id")
	private Long allocationId;

	@Column(name = "product_id")
	private Long productId;

	@Column(name = "product_name", length = 200)
	private String productName;

	@Column(name = "sku_code", length = 100)
	private String skuCode;

	@Column(name = "warehouse_id")
	private Integer warehouseId;

	@Column(name = "warehouse_name", length = 200)
	private String warehouseName;

	@Column(name = "rack_id")
	private Integer rackId;

	@Column(name = "bin_id")
	private Integer binId;

	@Column(name = "current_qty")
	private Double currentQty;

	@Column(name = "threshold_qty")
	private Double thresholdQty;

	@Column(name = "message", length = 1000)
	private String message;

	/** OPEN | ACKNOWLEDGED | RESOLVED | AUTO_RESOLVED */
	@Column(name = "status", length = 30)
	private String status = "OPEN";

	@Column(name = "assigned_to")
	private Long assignedTo;

	@Column(name = "acknowledged_by")
	private Long acknowledgedBy;

	@Column(name = "acknowledged_at")
	private LocalDateTime acknowledgedAt;

	@Column(name = "resolved_by")
	private Long resolvedBy;

	@Column(name = "resolved_at")
	private LocalDateTime resolvedAt;

	@Column(name = "resolution_note", length = 500)
	private String resolutionNote;

	/** Reference to auto-created PO or transfer */
	@Column(name = "reference_id")
	private Long referenceId;

	@Column(name = "reference_type", length = 50)
	private String referenceType;

	@Column(name = "notification_sent")
	private Boolean notificationSent = false;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}