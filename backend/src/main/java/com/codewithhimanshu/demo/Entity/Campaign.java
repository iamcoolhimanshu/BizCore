package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class Campaign extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String status;
    private String campaign_name;
    private String product;
    private String end_date;
    private String type;

    @Column(name = "expected_respomse")
    private String expected_response;

    private double exchange_rate;
    private String numbers_sent;
    private String currency;
    private String campaign_owner;
    private double actual_cost;
    private String start_date;

    @Column(name = "expected_revenue_")
    private double expected_revenue;

    @Column(name = "budgeted_cost")
    private double budget;

    @Column(name = "lead_id")
    private Integer leadId;

    // ── B2C Fields ─────────────────────────────────────────────────────────
    private String trigger_type;          // Event / Scheduled / Behavioural / Segment
    private String channel;               // POS / WhatsApp / SMS / Email / App / Web
    private String segment_definition;    // JSON or free text segment rule
    private String loyalty_tier_target;   // Bronze / Silver / Gold / Platinum / All
    private String offer_linked;          // Offer or Coupon ID linked to this campaign
    private String campaign_goal;         // Win-back / Acquisition / Retention / Upsell
}
