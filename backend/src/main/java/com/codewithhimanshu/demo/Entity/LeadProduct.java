package com.codewithhimanshu.demo.Entity;
import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadProduct {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "lead_id")
    private Integer leadId;
    
    private String product_name;
    private String sub_product;
    private String quantity;
    private String list_price;
    private String discount;
    private String total;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String added_at;
}