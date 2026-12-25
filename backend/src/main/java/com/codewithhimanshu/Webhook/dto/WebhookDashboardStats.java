package com.codewithhimanshu.Webhook.dto;

import com.codewithhimanshu.Webhook.entity.WebhookDeliveryLog_t;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebhookDashboardStats {
    private long totalWebhooks;
    private long activeWebhooks;
    private long totalEventsTriggered;
    private long successfulDeliveries;
    private long failedDeliveries;
    private long pendingRetries;
    private List<Map<String, Object>> deliveryTrend;
    private Map<String, Object> successFailureRatio;
    private List<Map<String, Object>> topTriggeredEvents;
    private List<Map<String, Object>> endpointHealth;
    private List<WebhookDeliveryLog_t> recentActivity;
    private List<WebhookDeliveryLog_t> failedAlerts;
}

