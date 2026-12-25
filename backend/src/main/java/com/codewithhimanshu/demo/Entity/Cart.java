package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "cart")
public class Cart extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String cart_ref;            // CART-XXXX
    private String customer_name;       // Display name
    private String contact_id;          // FK to Contact
    private String channel;             // Web / App / POS
    private Integer item_count;
    private Double cart_value;
    private String status;              // Active / Abandoned / Converted
    private String abandoned_at;        // ISO datetime string
    private String recovery_sent;       // Yes / No
    private String items_json;          // JSON array of cart items
    private String coupon_applied;      // Coupon code if applied
}
