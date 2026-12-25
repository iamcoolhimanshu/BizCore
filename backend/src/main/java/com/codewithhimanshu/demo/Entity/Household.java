package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "household")
public class Household extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String household_ref;         // HH-XXXX
    private String household_name;        // e.g. "Mehta Family"
    private String primary_contact;       // Primary buyer name
    private String primary_contact_id;    // FK to Contact
    private String members_json;          // JSON: [{name, role, loyalty_tier, contact_id}]
    private String shared_wallet;         // Yes / No
    private String preferred_channel;     // WhatsApp / Email / SMS / App
    private String preferred_store;       // Store name
    private Double total_spend;
    private Integer total_orders;
}
