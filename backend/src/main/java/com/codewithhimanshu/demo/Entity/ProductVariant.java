package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_variant")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductVariant extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "product_id")
    private Integer productId;

    @Column(unique = true)
    private String sku;

    @Column(unique = true)
    private String barcode;

    private String size;
    private String color;
    private String material;

    @Column(precision = 10, scale = 3)
    private BigDecimal weight;

    @Column(precision = 18, scale = 2)
    private BigDecimal mrp;

    @Column(name = "sale_price", precision = 18, scale = 2)
    private BigDecimal salePrice;

    private String status;
}