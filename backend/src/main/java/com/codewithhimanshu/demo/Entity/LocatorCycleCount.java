package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "locator_cycle_count")
public class LocatorCycleCount extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "org_id", nullable = false, length = 50)
	private String orgId;

	@Column(name = "subinventory_id", nullable = false)
	private Integer subinventoryId;

	@Column(name = "locator_id", nullable = false)
	private Integer locatorId;

	@Column(name = "locator_code", length = 200)
	private String locatorCode;

	@Column(name = "item_id", nullable = false)
	private Long itemId;

	@Column(name = "item_code", length = 100)
	private String itemCode;

	@Column(name = "item_name", length = 200)
	private String itemName;

	@Column(name = "batch_id", length = 100)
	private String batchId;

	@Column(name = "book_qty")
	private Double bookQty;

	@Column(name = "physical_qty")
	private Double physicalQty;

	@Column(name = "variance_qty")
	private Double varianceQty;

	@Column(name = "count_date", nullable = false)
	private LocalDate countDate;

	@Column(name = "status", length = 20)
	private String status = "OPEN";

	@Column(name = "counted_by")
	private Long countedBy;

	@Column(name = "approved_by")
	private Long approvedBy;

	@Column(name = "approved_at")
	private LocalDateTime approvedAt;

	@Column(name = "remarks", columnDefinition = "TEXT")
	private String remarks;

	@PrePersist
	@PreUpdate
	public void calcVariance() {
		if (physicalQty != null && bookQty != null) {
			this.varianceQty = physicalQty - bookQty;
		}
	}
}