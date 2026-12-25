package com.codewithhimanshu.Webhook.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.codewithhimanshu.Webhook.dto.WebhookDashboardStats;
import com.codewithhimanshu.Webhook.dto.WebhookEventDefinition;
import com.codewithhimanshu.Webhook.dto.WebhookTestRequest;
import com.codewithhimanshu.Webhook.dto.WebhookTestResponse;
import com.codewithhimanshu.Webhook.entity.WebhookDeliveryLog_t;
import com.codewithhimanshu.Webhook.entity.Webhook_t;
import com.codewithhimanshu.Webhook.repository.WebhookDeliveryLog_Repository;
import com.codewithhimanshu.Webhook.repository.Webhook_Repository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class Webhook_Service {

	@Autowired
	private Webhook_Repository repository;

	@Autowired
	private WebhookDeliveryLog_Repository logRepository;

	@Autowired
	private WebhookEventRegistryService eventRegistryService;

	@Autowired
	private AppUserServiceImpl appUserService;

	private final ObjectMapper objectMapper = new ObjectMapper();

	public Long getAccountId() {
		try {
			Long accountId = appUserService.getLoggedInUserAccountId();
			return accountId != null ? accountId : 1L;
		} catch (Exception e) {
			return 1L;
		}
	}

	public List<Webhook_t> getAll() {
		Long accountId = getAccountId();
		List<Webhook_t> list = repository.findByAccountId(accountId);
		if (list.isEmpty()) {
			list = repository.findAll();
		}
		return list.stream().map(this::maskSecrets).collect(Collectors.toList());
	}

	public Webhook_t getById(Long id) {
		Webhook_t entity = repository.findById(id)
				.orElseThrow(() -> new RuntimeException("Webhook not found with id: " + id));
		return maskSecrets(entity);
	}

	public Webhook_t getRawById(Long id) {
		return repository.findById(id)
				.orElseThrow(() -> new RuntimeException("Webhook not found with id: " + id));
	}

	public Webhook_t create(Webhook_t entity) {
		Long accountId = getAccountId();
		if (entity.getAccountId() == null) {
			entity.setAccountId(accountId);
		}
		if (entity.getHttpMethod() == null || entity.getHttpMethod().isBlank()) {
			entity.setHttpMethod("POST");
		}
		if (entity.getAuthType() == null || entity.getAuthType().isBlank()) {
			entity.setAuthType("NONE");
		}
		if (entity.getEnvironment() == null || entity.getEnvironment().isBlank()) {
			entity.setEnvironment("PRODUCTION");
		}
		if (entity.getConnectionTimeoutMs() == null || entity.getConnectionTimeoutMs() <= 0) {
			entity.setConnectionTimeoutMs(5000);
		}
		if (entity.getRequestTimeoutMs() == null || entity.getRequestTimeoutMs() <= 0) {
			entity.setRequestTimeoutMs(10000);
		}
		if (entity.getRetryCount() == null || entity.getRetryCount() <= 0) {
			entity.setRetryCount(3);
		}
		if (entity.getSubscribedEvents() == null || entity.getSubscribedEvents().isBlank()) {
			entity.setSubscribedEvents(entity.getEventType() != null ? entity.getEventType() : "all");
		} else if (entity.getEventType() == null || entity.getEventType().isBlank()) {
			entity.setEventType(entity.getSubscribedEvents().split(",")[0].trim());
		}

		Webhook_t saved = repository.save(entity);
		return maskSecrets(saved);
	}

	public Webhook_t update(Long id, Webhook_t updated) {
		Webhook_t existing = getRawById(id);
		existing.setWebhookName(updated.getWebhookName());
		existing.setWebhookUrl(updated.getWebhookUrl());
		existing.setEventType(updated.getEventType());
		existing.setSubscribedEvents(updated.getSubscribedEvents() != null ? updated.getSubscribedEvents() : updated.getEventType());
		existing.setHttpMethod(updated.getHttpMethod() != null ? updated.getHttpMethod() : "POST");
		existing.setAuthType(updated.getAuthType() != null ? updated.getAuthType() : "NONE");

		// Only update secrets if newly provided and not masked
		if (updated.getAuthToken() != null && !updated.getAuthToken().isBlank() && !updated.getAuthToken().contains("••••")) {
			existing.setAuthToken(updated.getAuthToken());
		}
		if (updated.getSecretKey() != null && !updated.getSecretKey().isBlank() && !updated.getSecretKey().contains("••••")) {
			existing.setSecretKey(updated.getSecretKey());
		}

		existing.setCustomHeadersJson(updated.getCustomHeadersJson());
		existing.setConnectionTimeoutMs(updated.getConnectionTimeoutMs() != null ? updated.getConnectionTimeoutMs() : 5000);
		existing.setRequestTimeoutMs(updated.getRequestTimeoutMs() != null ? updated.getRequestTimeoutMs() : 10000);
		existing.setHttpHeaderKey(updated.getHttpHeaderKey());
		existing.setHttpHeaderValue(updated.getHttpHeaderValue());
		existing.setFilterField(updated.getFilterField());
		existing.setFilterOperator(updated.getFilterOperator() != null ? updated.getFilterOperator() : "EQUALS");
		existing.setFilterValue(updated.getFilterValue());
		existing.setFilterCondition(updated.getFilterCondition() != null ? updated.getFilterCondition() : "AND");
		existing.setEnvironment(updated.getEnvironment() != null ? updated.getEnvironment() : "PRODUCTION");
		existing.setRetryCount(updated.getRetryCount() != null ? updated.getRetryCount() : 3);
		existing.setIsActive(updated.getIsActive());
		existing.setDescription(updated.getDescription());
		existing.setUpdatedBy(updated.getUpdatedBy());

		Webhook_t saved = repository.save(existing);
		return maskSecrets(saved);
	}

	public void delete(Long id) {
		repository.delete(getRawById(id));
	}

	/** Backward compatible simple test */
	public boolean sendTest(Long id) {
		Webhook_t webhook = getRawById(id);
		Map<String, Object> testPayload = buildTestPayload(webhook);
		WebhookTestResponse resp = executeDispatch(webhook, "test.ping", "System", testPayload, true);
		return resp.isSuccess();
	}

	/** Comprehensive Webhook Test with full response diagnostics */
	public WebhookTestResponse testWebhook(WebhookTestRequest req) {
		Webhook_t webhook = new Webhook_t();
		if (req.getWebhookId() != null && req.getWebhookId() > 0) {
			try {
				webhook = getRawById(req.getWebhookId());
			} catch (Exception ignored) {
			}
		}

		if (req.getDestinationUrl() != null && !req.getDestinationUrl().isBlank()) {
			webhook.setWebhookUrl(req.getDestinationUrl());
		}
		if (req.getHttpMethod() != null && !req.getHttpMethod().isBlank()) {
			webhook.setHttpMethod(req.getHttpMethod());
		}
		if (req.getAuthType() != null && !req.getAuthType().isBlank()) {
			webhook.setAuthType(req.getAuthType());
		}
		if (req.getAuthToken() != null && !req.getAuthToken().isBlank() && !req.getAuthToken().contains("••••")) {
			webhook.setAuthToken(req.getAuthToken());
		}
		if (req.getSecretKey() != null && !req.getSecretKey().isBlank() && !req.getSecretKey().contains("••••")) {
			webhook.setSecretKey(req.getSecretKey());
		}
		if (req.getCustomHeadersJson() != null) {
			webhook.setCustomHeadersJson(req.getCustomHeadersJson());
		}
		if (req.getHttpHeaderKey() != null) {
			webhook.setHttpHeaderKey(req.getHttpHeaderKey());
		}
		if (req.getHttpHeaderValue() != null) {
			webhook.setHttpHeaderValue(req.getHttpHeaderValue());
		}
		if (webhook.getConnectionTimeoutMs() == null) {
			webhook.setConnectionTimeoutMs(5000);
		}
		if (webhook.getRequestTimeoutMs() == null) {
			webhook.setRequestTimeoutMs(10000);
		}

		String eventType = req.getEventType() != null && !req.getEventType().isBlank() ? req.getEventType() : "test.ping";
		Object payload = req.getCustomPayload() != null && !req.getCustomPayload().isEmpty()
				? req.getCustomPayload()
				: eventRegistryService.getSamplePayload(eventType);

		return executeDispatch(webhook, eventType, "Test", payload, true);
	}

	/** Trigger webhooks for a given event type across registered webhooks */
	public void trigger(String eventType, Object payload) {
		publishEvent(eventType, "General", payload);
	}

	/** Enterprise publish event across subscribed active webhooks */
	public void publishEvent(String eventType, String module, Object payload) {
		try {
			List<Webhook_t> activeHooks = repository.findByIsActiveTrue();
			for (Webhook_t hook : activeHooks) {
				if (isSubscribed(hook, eventType)) {
					if (matchesFilter(hook, payload)) {
						executeDispatch(hook, eventType, module, payload, false);
					}
				}
			}
		} catch (Exception e) {
			log.error("Error publishing webhook event: {}", eventType, e);
		}
	}

	/** Re-deliver a failed delivery log */
	public WebhookDeliveryLog_t retryDelivery(Long logId) {
		WebhookDeliveryLog_t deliveryLog = logRepository.findById(logId)
				.orElseThrow(() -> new RuntimeException("Delivery log not found with id: " + logId));

		Webhook_t webhook = null;
		if (deliveryLog.getWebhookId() != null) {
			webhook = repository.findById(deliveryLog.getWebhookId()).orElse(null);
		}

		if (webhook == null) {
			// Reconstitute minimal webhook from log
			webhook = new Webhook_t();
			webhook.setWebhookUrl(deliveryLog.getDestinationUrl());
			webhook.setHttpMethod(deliveryLog.getHttpMethod());
			webhook.setConnectionTimeoutMs(5000);
			webhook.setRequestTimeoutMs(10000);
		}

		Object payloadObj;
		try {
			payloadObj = objectMapper.readValue(deliveryLog.getRequestPayload(), Object.class);
		} catch (Exception e) {
			payloadObj = deliveryLog.getRequestPayload();
		}

		deliveryLog.setRetryCount(deliveryLog.getRetryCount() + 1);

		executeDispatch(webhook, deliveryLog.getEventType(), deliveryLog.getModuleName(), payloadObj, false, deliveryLog);
		return deliveryLog;
	}

	/** Manual trigger for any registered event type directly from Event Registry */
	public WebhookTestResponse simulateEvent(String eventType, Long webhookId) {
		Map<String, Object> sample = eventRegistryService.getSamplePayload(eventType);
		WebhookEventDefinition def = eventRegistryService.getEvent(eventType);
		String module = def != null ? def.getModule() : "System";

		if (webhookId != null && webhookId > 0) {
			Webhook_t hook = getRawById(webhookId);
			return executeDispatch(hook, eventType, module, sample, false);
		} else {
			publishEvent(eventType, module, sample);
			return WebhookTestResponse.builder()
					.success(true)
					.statusCode(200)
					.statusText("Event Dispatched to all subscribed endpoints")
					.requestPayload(sample)
					.build();
		}
	}

	/** Core dispatch execution supporting timeouts, HMAC signatures, custom headers, and delivery logging */
	private WebhookTestResponse executeDispatch(Webhook_t webhook, String eventType, String module, Object payload, boolean isTest) {
		return executeDispatch(webhook, eventType, module, payload, isTest, null);
	}

	private WebhookTestResponse executeDispatch(Webhook_t webhook, String eventType, String module, Object payload, boolean isTest, WebhookDeliveryLog_t existingLog) {
		long start = System.currentTimeMillis();
		String eventId = existingLog != null ? existingLog.getEventId() : "EVT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);
		headers.set("User-Agent", "SureCRM-Webhook-Engine/2.0");
		headers.set("X-SureCRM-Event", eventType);
		headers.set("X-SureCRM-Delivery-Id", eventId);
		headers.set("X-SureCRM-Timestamp", LocalDateTime.now().toString());

		// Authentication
		String authType = webhook.getAuthType() != null ? webhook.getAuthType().toUpperCase() : "NONE";
		if ("BEARER".equals(authType) && webhook.getAuthToken() != null && !webhook.getAuthToken().isBlank()) {
			headers.set("Authorization", "Bearer " + webhook.getAuthToken().trim());
		} else if ("API_KEY".equals(authType) && webhook.getAuthToken() != null && !webhook.getAuthToken().isBlank()) {
			headers.set("X-Api-Key", webhook.getAuthToken().trim());
		} else if ("BASIC".equals(authType) && webhook.getAuthToken() != null && !webhook.getAuthToken().isBlank()) {
			String encoded = Base64.getEncoder().encodeToString(webhook.getAuthToken().getBytes(StandardCharsets.UTF_8));
			headers.set("Authorization", "Basic " + encoded);
		}

		// Backward compatible single header key/value
		if (webhook.getHttpHeaderKey() != null && !webhook.getHttpHeaderKey().isBlank()) {
			headers.set(webhook.getHttpHeaderKey(), webhook.getHttpHeaderValue());
		}

		// Custom Headers JSON
		if (webhook.getCustomHeadersJson() != null && !webhook.getCustomHeadersJson().isBlank()) {
			try {
				JsonNode root = objectMapper.readTree(webhook.getCustomHeadersJson());
				if (root.isObject()) {
					root.fields().forEachRemaining(entry -> headers.set(entry.getKey(), entry.getValue().asText()));
				}
			} catch (Exception ignored) {
			}
		}

		// Serialize payload
		String jsonPayload = "";
		try {
			jsonPayload = objectMapper.writeValueAsString(payload);
		} catch (Exception e) {
			jsonPayload = String.valueOf(payload);
		}

		// HMAC-SHA256 signature if secretKey provided
		if (webhook.getSecretKey() != null && !webhook.getSecretKey().isBlank()) {
			String signature = calculateHmacSha256(jsonPayload, webhook.getSecretKey());
			headers.set("X-SureCRM-Signature-256", "sha256=" + signature);
		}

		// RestTemplate with custom timeout
		int connectTimeout = webhook.getConnectionTimeoutMs() != null ? webhook.getConnectionTimeoutMs() : 5000;
		int readTimeout = webhook.getRequestTimeoutMs() != null ? webhook.getRequestTimeoutMs() : 10000;

		SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
		factory.setConnectTimeout(connectTimeout);
		factory.setReadTimeout(readTimeout);
		RestTemplate customRest = new RestTemplate(factory);

		HttpMethod method = HttpMethod.POST;
		if (webhook.getHttpMethod() != null) {
			try {
				method = HttpMethod.valueOf(webhook.getHttpMethod().toUpperCase());
			} catch (Exception ignored) {
			}
		}

		WebhookDeliveryLog_t logEntry = existingLog != null ? existingLog : new WebhookDeliveryLog_t();
		logEntry.setEventId(eventId);
		logEntry.setWebhookId(webhook.getId());
		logEntry.setWebhookName(webhook.getWebhookName() != null ? webhook.getWebhookName() : "Dynamic Test");
		logEntry.setEventType(eventType);
		logEntry.setModuleName(module);
		logEntry.setDestinationUrl(webhook.getWebhookUrl());
		logEntry.setHttpMethod(method.name());
		logEntry.setRequestHeaders(headers.toString());
		logEntry.setRequestPayload(jsonPayload);
		logEntry.setTriggeredAt(LocalDateTime.now());
		logEntry.setAccountId(webhook.getAccountId() != null ? webhook.getAccountId() : getAccountId());

		WebhookTestResponse testResp = new WebhookTestResponse();
		Map<String, String> reqHeadersMap = new HashMap<>();
		headers.forEach((k, v) -> reqHeadersMap.put(k, String.join(", ", v)));
		testResp.setRequestHeaders(reqHeadersMap);
		testResp.setRequestPayload(payload);

		try {
			HttpEntity<String> entity = new HttpEntity<>(jsonPayload, headers);
			ResponseEntity<String> response = customRest.exchange(webhook.getWebhookUrl(), method, entity, String.class);
			long duration = System.currentTimeMillis() - start;

			logEntry.setHttpStatus(response.getStatusCodeValue());
			logEntry.setResponseDurationMs(duration);
			logEntry.setResponseHeaders(response.getHeaders().toString());
			logEntry.setResponseBody(response.getBody());
			logEntry.setDeliveryStatus(response.getStatusCode().is2xxSuccessful() ? "SUCCESS" : "FAILED");
			logEntry.setErrorMessage(null);

			testResp.setSuccess(response.getStatusCode().is2xxSuccessful());
			testResp.setStatusCode(response.getStatusCodeValue());
			testResp.setStatusText(response.getStatusCode().name());
			testResp.setLatencyMs(duration);
			Map<String, String> respHeadersMap = new HashMap<>();
			response.getHeaders().forEach((k, v) -> respHeadersMap.put(k, String.join(", ", v)));
			testResp.setResponseHeaders(respHeadersMap);
			testResp.setResponseBody(response.getBody());

			if (webhook.getId() != null) {
				webhook.setLastTriggeredAt(LocalDateTime.now());
				webhook.setTotalTriggered((webhook.getTotalTriggered() != null ? webhook.getTotalTriggered() : 0L) + 1);
				repository.save(webhook);
			}

		} catch (HttpStatusCodeException hex) {
			long duration = System.currentTimeMillis() - start;
			logEntry.setHttpStatus(hex.getRawStatusCode());
			logEntry.setResponseDurationMs(duration);
			logEntry.setResponseHeaders(hex.getResponseHeaders() != null ? hex.getResponseHeaders().toString() : "");
			logEntry.setResponseBody(hex.getResponseBodyAsString());
			logEntry.setDeliveryStatus(resolveFailureStatus(logEntry, webhook));
			logEntry.setErrorMessage(hex.getStatusText() + " : " + hex.getResponseBodyAsString());

			testResp.setSuccess(false);
			testResp.setStatusCode(hex.getRawStatusCode());
			testResp.setStatusText(hex.getStatusText());
			testResp.setLatencyMs(duration);
			testResp.setResponseBody(hex.getResponseBodyAsString());
			testResp.setErrorMessage("HTTP Error " + hex.getRawStatusCode() + " - " + hex.getStatusText());

		} catch (Exception ex) {
			long duration = System.currentTimeMillis() - start;
			logEntry.setHttpStatus(0);
			logEntry.setResponseDurationMs(duration);
			logEntry.setResponseBody("");
			logEntry.setDeliveryStatus(resolveFailureStatus(logEntry, webhook));
			logEntry.setErrorMessage(ex.getMessage() != null ? ex.getMessage() : ex.getClass().getSimpleName());

			testResp.setSuccess(false);
			testResp.setStatusCode(504);
			testResp.setStatusText("GATEWAY_TIMEOUT_OR_CONNECTION_REFUSED");
			testResp.setLatencyMs(duration);
			testResp.setErrorMessage(ex.getMessage() != null ? ex.getMessage() : "Failed to connect to webhook destination URL");
		}

		// Save delivery log unless caller is an ephemeral unpersisted test without URL
		if (webhook.getWebhookUrl() != null && !webhook.getWebhookUrl().isBlank()) {
			logRepository.save(logEntry);
		}

		return testResp;
	}

	private String resolveFailureStatus(WebhookDeliveryLog_t logEntry, Webhook_t webhook) {
		int maxRetries = webhook.getRetryCount() != null ? webhook.getRetryCount() : 3;
		logEntry.setMaxRetries(maxRetries);
		if (logEntry.getRetryCount() >= maxRetries) {
			return "DEAD_LETTER";
		} else {
			logEntry.setNextRetryAt(LocalDateTime.now().plusMinutes(Math.max(1, (long) Math.pow(2, logEntry.getRetryCount()))));
			return "PENDING_RETRY";
		}
	}

	public WebhookDashboardStats getDashboardStats() {
		Long accountId = getAccountId();
		List<Webhook_t> allWebhooks = repository.findByAccountId(accountId);
		if (allWebhooks.isEmpty()) {
			allWebhooks = repository.findAll();
		}

		long totalWebhooks = allWebhooks.size();
		long activeWebhooks = allWebhooks.stream().filter(w -> Boolean.TRUE.equals(w.getIsActive())).count();

		List<WebhookDeliveryLog_t> logs = logRepository.findRecentLogs(accountId);
		if (logs.isEmpty() && accountId != null) {
			logs = logRepository.findRecentLogs(null);
		}

		long totalEventsTriggered = logs.size();
		long successfulDeliveries = logs.stream().filter(l -> "SUCCESS".equalsIgnoreCase(l.getDeliveryStatus())).count();
		long failedDeliveries = logs.stream().filter(l -> "FAILED".equalsIgnoreCase(l.getDeliveryStatus()) || "DEAD_LETTER".equalsIgnoreCase(l.getDeliveryStatus())).count();
		long pendingRetries = logs.stream().filter(l -> "PENDING_RETRY".equalsIgnoreCase(l.getDeliveryStatus())).count();

		// Delivery trend past 7 days
		List<Map<String, Object>> trend = new ArrayList<>();
		DateTimeFormatter dtf = DateTimeFormatter.ofPattern("MMM dd");
		LocalDate today = LocalDate.now();
		for (int i = 6; i >= 0; i--) {
			LocalDate day = today.minusDays(i);
			long dayTotal = logs.stream().filter(l -> l.getTriggeredAt() != null && l.getTriggeredAt().toLocalDate().isEqual(day)).count();
			long daySuccess = logs.stream().filter(l -> l.getTriggeredAt() != null && l.getTriggeredAt().toLocalDate().isEqual(day) && "SUCCESS".equalsIgnoreCase(l.getDeliveryStatus())).count();
			long dayFailed = dayTotal - daySuccess;
			Map<String, Object> dayMap = new LinkedHashMap<>();
			dayMap.put("date", day.format(dtf));
			dayMap.put("total", dayTotal);
			dayMap.put("success", daySuccess);
			dayMap.put("failed", dayFailed);
			trend.add(dayMap);
		}

		// Success vs Failure ratio
		Map<String, Object> ratio = new LinkedHashMap<>();
		ratio.put("successCount", successfulDeliveries);
		ratio.put("failedCount", failedDeliveries);
		ratio.put("pendingCount", pendingRetries);
		double successRate = totalEventsTriggered > 0 ? ((double) successfulDeliveries / totalEventsTriggered) * 100.0 : 100.0;
		ratio.put("successRatePercent", Math.round(successRate * 10.0) / 10.0);

		// Top Triggered Events
		Map<String, Long> eventCounts = logs.stream()
				.collect(Collectors.groupingBy(WebhookDeliveryLog_t::getEventType, Collectors.counting()));
		List<Map<String, Object>> topEvents = eventCounts.entrySet().stream()
				.sorted(Map.Entry.<String, Long>comparingByValue().reversed())
				.limit(5)
				.map(e -> {
					Map<String, Object> m = new LinkedHashMap<>();
					m.put("eventType", e.getKey());
					m.put("count", e.getValue());
					WebhookEventDefinition def = eventRegistryService.getEvent(e.getKey());
					m.put("module", def != null ? def.getModule() : "CRM");
					return m;
				}).collect(Collectors.toList());

		// Endpoint Health Status
		List<Map<String, Object>> healthList = new ArrayList<>();
		for (Webhook_t hook : allWebhooks) {
			List<WebhookDeliveryLog_t> hookLogs = logs.stream()
					.filter(l -> hook.getId() != null && hook.getId().equals(l.getWebhookId()))
					.collect(Collectors.toList());

			long hookTotal = hookLogs.size();
			long hookSuccess = hookLogs.stream().filter(l -> "SUCCESS".equalsIgnoreCase(l.getDeliveryStatus())).count();
			double hookRate = hookTotal > 0 ? ((double) hookSuccess / hookTotal) * 100.0 : 100.0;
			long avgLatency = hookLogs.isEmpty() ? 0 : (long) hookLogs.stream().mapToLong(l -> l.getResponseDurationMs() != null ? l.getResponseDurationMs() : 0).average().orElse(0);

			String status = "HEALTHY";
			if (!Boolean.TRUE.equals(hook.getIsActive())) {
				status = "INACTIVE";
			} else if (hookTotal > 0 && hookRate < 60.0) {
				status = "DOWN";
			} else if (hookTotal > 0 && hookRate < 90.0) {
				status = "DEGRADED";
			}

			Map<String, Object> h = new LinkedHashMap<>();
			h.put("webhookId", hook.getId());
			h.put("webhookName", hook.getWebhookName());
			h.put("webhookUrl", hook.getWebhookUrl());
			h.put("status", status);
			h.put("totalCalls", hookTotal);
			h.put("successRate", Math.round(hookRate * 10.0) / 10.0);
			h.put("avgLatencyMs", avgLatency);
			healthList.add(h);
		}

		List<WebhookDeliveryLog_t> recentActivity = logs.stream().limit(10).collect(Collectors.toList());
		List<WebhookDeliveryLog_t> failedAlerts = logs.stream()
				.filter(l -> "FAILED".equalsIgnoreCase(l.getDeliveryStatus()) || "PENDING_RETRY".equalsIgnoreCase(l.getDeliveryStatus()) || "DEAD_LETTER".equalsIgnoreCase(l.getDeliveryStatus()))
				.limit(10)
				.collect(Collectors.toList());

		return WebhookDashboardStats.builder()
				.totalWebhooks(totalWebhooks)
				.activeWebhooks(activeWebhooks)
				.totalEventsTriggered(totalEventsTriggered)
				.successfulDeliveries(successfulDeliveries)
				.failedDeliveries(failedDeliveries)
				.pendingRetries(pendingRetries)
				.deliveryTrend(trend)
				.successFailureRatio(ratio)
				.topTriggeredEvents(topEvents)
				.endpointHealth(healthList)
				.recentActivity(recentActivity)
				.failedAlerts(failedAlerts)
				.build();
	}

	public List<WebhookDeliveryLog_t> getDeliveryLogs(Long webhookId, String status, String module, String search) {
		Long accountId = getAccountId();
		List<WebhookDeliveryLog_t> list = logRepository.findRecentLogs(accountId);
		if (list.isEmpty() && accountId != null) {
			list = logRepository.findRecentLogs(null);
		}

		return list.stream().filter(l -> {
			if (webhookId != null && webhookId > 0 && !webhookId.equals(l.getWebhookId())) return false;
			if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status) && !status.equalsIgnoreCase(l.getDeliveryStatus())) return false;
			if (module != null && !module.isBlank() && !"ALL".equalsIgnoreCase(module) && !module.equalsIgnoreCase(l.getModuleName())) return false;
			if (search != null && !search.isBlank()) {
				String q = search.toLowerCase();
				boolean match = (l.getEventId() != null && l.getEventId().toLowerCase().contains(q))
						|| (l.getWebhookName() != null && l.getWebhookName().toLowerCase().contains(q))
						|| (l.getEventType() != null && l.getEventType().toLowerCase().contains(q))
						|| (l.getDestinationUrl() != null && l.getDestinationUrl().toLowerCase().contains(q));
				if (!match) return false;
			}
			return true;
		}).collect(Collectors.toList());
	}

	public List<WebhookDeliveryLog_t> getFailedDeliveries() {
		Long accountId = getAccountId();
		List<WebhookDeliveryLog_t> alerts = logRepository.findFailedAlerts(accountId);
		if (alerts.isEmpty() && accountId != null) {
			alerts = logRepository.findFailedAlerts(null);
		}
		return alerts;
	}

	public WebhookDeliveryLog_t getDeliveryLogById(Long id) {
		return logRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Delivery log not found with id: " + id));
	}

	private boolean isSubscribed(Webhook_t hook, String eventType) {
		if ("all".equalsIgnoreCase(hook.getEventType())) return true;
		if (eventType.equalsIgnoreCase(hook.getEventType())) return true;
		if (hook.getSubscribedEvents() != null) {
			String[] evts = hook.getSubscribedEvents().split(",");
			for (String e : evts) {
				String trimmed = e.trim();
				if ("all".equalsIgnoreCase(trimmed) || eventType.equalsIgnoreCase(trimmed)) {
					return true;
				}
			}
		}
		return false;
	}

	private boolean matchesFilter(Webhook_t hook, Object payload) {
		if (hook.getFilterField() == null || hook.getFilterField().isBlank() || hook.getFilterValue() == null || hook.getFilterValue().isBlank()) {
			return true;
		}
		try {
			JsonNode node = objectMapper.valueToTree(payload);
			String fieldName = hook.getFilterField().trim();
			JsonNode targetNode = node.get(fieldName);
			if (targetNode == null && node.has("data")) {
				targetNode = node.get("data").get(fieldName);
			}
			if (targetNode == null) return false;

			String actualVal = targetNode.asText();
			String expectedVal = hook.getFilterValue().trim();
			String op = hook.getFilterOperator() != null ? hook.getFilterOperator().toUpperCase() : "EQUALS";

			switch (op) {
				case "NOT_EQUALS":
					return !actualVal.equalsIgnoreCase(expectedVal);
				case "CONTAINS":
					return actualVal.toLowerCase().contains(expectedVal.toLowerCase());
				case "GREATER_THAN":
					return Double.parseDouble(actualVal) > Double.parseDouble(expectedVal);
				case "LESS_THAN":
					return Double.parseDouble(actualVal) < Double.parseDouble(expectedVal);
				case "IN":
					return Arrays.stream(expectedVal.split(",")).map(String::trim).anyMatch(actualVal::equalsIgnoreCase);
				case "EQUALS":
				default:
					return actualVal.equalsIgnoreCase(expectedVal);
			}
		} catch (Exception e) {
			return true;
		}
	}

	private String calculateHmacSha256(String data, String secret) {
		try {
			Mac mac = Mac.getInstance("HmacSHA256");
			SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
			mac.init(secretKey);
			byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
			StringBuilder hex = new StringBuilder();
			for (byte b : rawHmac) {
				hex.append(String.format("%02x", b));
			}
			return hex.toString();
		} catch (Exception e) {
			log.error("Failed calculating HMAC SHA-256", e);
			return "";
		}
	}

	private Webhook_t maskSecrets(Webhook_t w) {
		if (w == null) return null;
		Webhook_t copy = new Webhook_t();
		copy.setId(w.getId());
		copy.setWebhookName(w.getWebhookName());
		copy.setWebhookUrl(w.getWebhookUrl());
		copy.setEventType(w.getEventType());
		copy.setSubscribedEvents(w.getSubscribedEvents() != null ? w.getSubscribedEvents() : w.getEventType());
		copy.setHttpMethod(w.getHttpMethod());
		copy.setAuthType(w.getAuthType());
		copy.setCustomHeadersJson(w.getCustomHeadersJson());
		copy.setConnectionTimeoutMs(w.getConnectionTimeoutMs());
		copy.setRequestTimeoutMs(w.getRequestTimeoutMs());
		copy.setHttpHeaderKey(w.getHttpHeaderKey());
		copy.setHttpHeaderValue(w.getHttpHeaderValue());
		copy.setFilterField(w.getFilterField());
		copy.setFilterOperator(w.getFilterOperator());
		copy.setFilterValue(w.getFilterValue());
		copy.setFilterCondition(w.getFilterCondition());
		copy.setEnvironment(w.getEnvironment());
		copy.setRetryCount(w.getRetryCount());
		copy.setIsActive(w.getIsActive());
		copy.setDescription(w.getDescription());
		copy.setLastTriggeredAt(w.getLastTriggeredAt());
		copy.setTotalTriggered(w.getTotalTriggered());
		copy.setAccountId(w.getAccountId());
		copy.setCreatedBy(w.getCreatedBy());
		copy.setUpdatedBy(w.getUpdatedBy());
		copy.setCreatedAt(w.getCreatedAt());
		copy.setUpdatedAt(w.getUpdatedAt());

		// Mask secrets
		if (w.getAuthToken() != null && !w.getAuthToken().isBlank()) {
			copy.setAuthToken("••••••••" + (w.getAuthToken().length() > 4 ? w.getAuthToken().substring(w.getAuthToken().length() - 4) : ""));
		}
		if (w.getSecretKey() != null && !w.getSecretKey().isBlank()) {
			copy.setSecretKey("••••••••••••");
		}
		return copy;
	}

	private Map<String, Object> buildTestPayload(Webhook_t webhook) {
		Map<String, Object> payload = new LinkedHashMap<>();
		payload.put("event", webhook.getEventType() != null ? webhook.getEventType() : "test.ping");
		payload.put("webhook_id", webhook.getId());
		payload.put("webhook_name", webhook.getWebhookName());
		payload.put("test", true);
		payload.put("timestamp", LocalDateTime.now().toString());
		Map<String, Object> data = new LinkedHashMap<>();
		data.put("id", 1001);
		data.put("source", "SureCRM Enterprise Webhook Center");
		data.put("message", "Live validation handshake payload delivered successfully");
		payload.put("data", data);
		return payload;
	}
}
