package com.codewithhimanshu.Webhook.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebhookTestResponse {
    private boolean success;
    private int statusCode;
    private String statusText;
    private long latencyMs;
    private Map<String, String> requestHeaders;
    private Object requestPayload;
    private Map<String, String> responseHeaders;
    private String responseBody;
    private String errorMessage;
}

