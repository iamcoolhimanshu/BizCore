package com.codewithhimanshu.Webhook.dto;

import lombok.Data;
import java.util.Map;

@Data
public class WebhookTestRequest {
    private Long webhookId;
    private String destinationUrl;
    private String httpMethod = "POST";
    private String authType = "NONE";
    private String authToken;
    private String secretKey;
    private String customHeadersJson;
    private String httpHeaderKey;
    private String httpHeaderValue;
    private String eventType = "test.ping";
    private Map<String, Object> customPayload;
}

