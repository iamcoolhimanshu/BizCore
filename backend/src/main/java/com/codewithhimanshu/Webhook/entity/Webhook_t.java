package com.codewithhimanshu.Webhook.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_webhook")
public class Webhook_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "webhook_name", nullable = false, length = 200)
    private String webhookName;

    @Column(name = "webhook_url", nullable = false, length = 1000)
    private String webhookUrl;

    @Column(name = "event_type", nullable = false, length = 100)
    private String eventType;

    @Column(name = "http_header_key", length = 200)
    private String httpHeaderKey;

    @Column(name = "http_header_value", length = 500)
    private String httpHeaderValue;

    @Column(name = "filter_field", length = 100)
    private String filterField;

    @Column(name = "filter_value", length = 200)
    private String filterValue;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "description", length = 1000)
    private String description;

    // Enterprise Webhook Extension Fields
    @Column(name = "http_method", length = 10)
    private String httpMethod = "POST";

    @Column(name = "auth_type", length = 50)
    private String authType = "NONE";

    @Column(name = "auth_token", length = 1000)
    private String authToken;

    @Column(name = "secret_key", length = 500)
    private String secretKey;

    @Column(name = "custom_headers_json", length = 2000)
    private String customHeadersJson;

    @Column(name = "connection_timeout_ms")
    private Integer connectionTimeoutMs = 5000;

    @Column(name = "request_timeout_ms")
    private Integer requestTimeoutMs = 10000;

    @Column(name = "filter_operator", length = 50)
    private String filterOperator = "EQUALS";

    @Column(name = "filter_condition", length = 20)
    private String filterCondition = "AND";

    @Column(name = "environment", length = 50)
    private String environment = "PRODUCTION";

    @Column(name = "retry_count")
    private Integer retryCount = 3;

    @Column(name = "subscribed_events", length = 2000)
    private String subscribedEvents;

    @Column(name = "last_triggered_at")
    private LocalDateTime lastTriggeredAt;

    @Column(name = "total_triggered")
    private Long totalTriggered = 0L;

    // Who columns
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
