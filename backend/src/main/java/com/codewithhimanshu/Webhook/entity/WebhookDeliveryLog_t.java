package com.codewithhimanshu.Webhook.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_webhook_delivery_log")
public class WebhookDeliveryLog_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_id", nullable = false, length = 64)
    private String eventId;

    @Column(name = "webhook_id")
    private Long webhookId;

    @Column(name = "webhook_name", length = 200)
    private String webhookName;

    @Column(name = "event_type", nullable = false, length = 100)
    private String eventType;

    @Column(name = "module_name", length = 100)
    private String moduleName;

    @Column(name = "destination_url", nullable = false, length = 1000)
    private String destinationUrl;

    @Column(name = "http_method", length = 10)
    private String httpMethod = "POST";

    @Column(name = "http_status")
    private Integer httpStatus;

    @Column(name = "response_duration_ms")
    private Long responseDurationMs;

    @Column(name = "delivery_status", length = 30)
    private String deliveryStatus; // SUCCESS, FAILED, RETRYING, DEAD_LETTER

    @Column(name = "retry_count")
    private Integer retryCount = 0;

    @Column(name = "max_retries")
    private Integer maxRetries = 3;

    @Column(name = "next_retry_at")
    private LocalDateTime nextRetryAt;

    @Column(name = "request_headers", columnDefinition = "TEXT")
    private String requestHeaders;

    @Column(name = "request_payload", columnDefinition = "TEXT")
    private String requestPayload;

    @Column(name = "response_headers", columnDefinition = "TEXT")
    private String responseHeaders;

    @Column(name = "response_body", columnDefinition = "TEXT")
    private String responseBody;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "triggered_at")
    private LocalDateTime triggeredAt;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}

