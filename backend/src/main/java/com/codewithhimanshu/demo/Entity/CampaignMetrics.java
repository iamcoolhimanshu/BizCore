package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "campaign_metrics")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CampaignMetrics extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "campaign_id", nullable = false)
    private Integer campaignId;

    @Column(name = "total_sent")
    private Integer totalSent = 0;

    @Column(name = "total_opened")
    private Integer totalOpened = 0;

    @Column(name = "total_clicked")
    private Integer totalClicked = 0;

    @Column(name = "total_replied")
    private Integer totalReplied = 0;

    @Column(name = "total_bounced")
    private Integer totalBounced = 0;

    @Column(name = "total_unsubscribed")
    private Integer totalUnsubscribed = 0;

    @Column(name = "total_conversions")
    private Integer totalConversions = 0;

    @Column(name = "open_rate")
    private Double openRate = 0.0;

    @Column(name = "click_rate")
    private Double clickRate = 0.0;

    @Column(name = "reply_rate")
    private Double replyRate = 0.0;

    @Column(name = "conversion_rate")
    private Double conversionRate = 0.0;

    @Column(name = "last_updated")
    private LocalDateTime lastUpdated;
}