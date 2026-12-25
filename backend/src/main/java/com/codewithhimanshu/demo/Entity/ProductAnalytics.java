package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_analytics")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductAnalytics extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "product_id")
    private Integer productId;

    private LocalDate date;

    @Column(precision = 18, scale = 2)
    private BigDecimal revenue;

    @Column(name = "active_users")
    private Integer activeUsers;

    @Column(name = "new_signups")
    private Integer newSignups;

    @Column(name = "churn_rate", precision = 5, scale = 2)
    private BigDecimal churnRate;

    @Column(name = "engagement_score", precision = 5, scale = 2)
    private BigDecimal engagementScore;

    @Column(name = "conversion_rate", precision = 5, scale = 2)
    private BigDecimal conversionRate;

    @Column(name = "generated_at")
    private LocalDateTime generatedAt;

    @PrePersist
    protected void onCreate() {
        generatedAt = LocalDateTime.now();
    }
}