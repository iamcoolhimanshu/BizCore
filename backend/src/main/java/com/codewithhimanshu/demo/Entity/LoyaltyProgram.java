package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "loyalty_program")
public class LoyaltyProgram extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // Tier config
    private String tier_name;           // Bronze / Silver / Gold / Platinum
    private String tier_color;          // Hex color for UI
    private Integer spend_min;          // Min spend (INR) to qualify
    private Integer spend_max;          // Max spend (null = unlimited)
    private Integer earn_rate;          // Points earned per ₹100 spent
    private Integer redeem_rate;        // Points redeemable per ₹100
    private Integer expiry_months;      // Points expiry in months

    // Member ledger (one row per member-tier snapshot)
    private String loyalty_id;          // LOY-XXXXX
    private String contact_name;        // Customer display name
    private String contact_id;          // FK to Contact.id as string
    private String current_tier;        // Current tier name
    private Integer points_balance;     // Live balance
    private Integer points_earned;      // Lifetime earned
    private Integer points_redeemed;    // Lifetime redeemed
}
