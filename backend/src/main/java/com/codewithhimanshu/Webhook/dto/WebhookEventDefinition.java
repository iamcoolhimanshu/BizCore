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
public class WebhookEventDefinition {
    private String eventType;
    private String eventName;
    private String module;
    private String category;
    private String description;
    private String triggerSource;
    private Boolean isActive;
    private Map<String, Object> samplePayload;
}

