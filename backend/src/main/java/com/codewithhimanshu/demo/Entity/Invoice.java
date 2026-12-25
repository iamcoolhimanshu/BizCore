package com.codewithhimanshu.demo.Entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.Data;

@Entity
@Table(name = "invoice")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class Invoice extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "customer_id")
	private Integer customerId;

	@Column(name = "invoice_number", unique = true)
	private String invoiceNumber;

	@Column(name = "invoice_date")
	private LocalDate invoiceDate;

	@Column(name = "due_date")
	private LocalDate dueDate;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(name = "total_amount", precision = 18, scale = 2)
	private BigDecimal totalAmount;

	private String currency;

	private String status;

}