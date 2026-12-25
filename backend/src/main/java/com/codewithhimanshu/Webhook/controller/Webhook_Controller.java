package com.codewithhimanshu.Webhook.controller;

import com.codewithhimanshu.Webhook.dto.WebhookDashboardStats;
import com.codewithhimanshu.Webhook.dto.WebhookEventDefinition;
import com.codewithhimanshu.Webhook.dto.WebhookTestRequest;
import com.codewithhimanshu.Webhook.dto.WebhookTestResponse;
import com.codewithhimanshu.Webhook.entity.WebhookDeliveryLog_t;
import com.codewithhimanshu.Webhook.entity.Webhook_t;
import com.codewithhimanshu.Webhook.service.WebhookEventRegistryService;
import com.codewithhimanshu.Webhook.service.Webhook_Service;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(value = "/api", produces = MediaType.APPLICATION_JSON_VALUE)
@Api(tags = { "Webhook" })
public class Webhook_Controller {

	@Autowired
	private Webhook_Service service;

	@Autowired
	private WebhookEventRegistryService eventRegistryService;

	@ApiOperation(value = "Get all Webhooks")
	@GetMapping("/webhook")
	public ResponseEntity<List<Webhook_t>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@ApiOperation(value = "Get Webhook by ID")
	@GetMapping("/webhook/{id}")
	public ResponseEntity<Webhook_t> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@ApiOperation(value = "Create Webhook")
	@PostMapping("/webhook")
	public ResponseEntity<Webhook_t> create(@RequestBody Webhook_t entity) {
		return ResponseEntity.status(HttpStatus.CREATED).body(service.create(entity));
	}

	@ApiOperation(value = "Update Webhook")
	@PutMapping("/webhook/{id}")
	public ResponseEntity<Webhook_t> update(@PathVariable Long id, @RequestBody Webhook_t entity) {
		return ResponseEntity.ok(service.update(id, entity));
	}

	@ApiOperation(value = "Delete Webhook")
	@DeleteMapping("/webhook/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.noContent().build();
	}

	@ApiOperation(value = "Send test payload to Webhook (Legacy / Shortcut)")
	@PostMapping("/webhook/{id}/test")
	public ResponseEntity<Map<String, Object>> sendTest(@PathVariable Long id) {
		boolean success = service.sendTest(id);
		Map<String, Object> resp = new java.util.HashMap<>();
		if (success) {
			resp.put("status", "success");
			resp.put("message", "Test payload delivered");
			return ResponseEntity.ok(resp);
		} else {
			resp.put("status", "failed");
			resp.put("message", "Could not deliver test payload — check destination URL or network connectivity");
			return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(resp);
		}
	}

	@ApiOperation(value = "Execute Advanced Webhook Test with Latency & Payload Inspection")
	@PostMapping("/webhook/test")
	public ResponseEntity<WebhookTestResponse> testWebhook(@RequestBody WebhookTestRequest request) {
		WebhookTestResponse response = service.testWebhook(request);
		return ResponseEntity.ok(response);
	}

	@ApiOperation(value = "Get Webhook Dashboard Analytics & KPIs")
	@GetMapping("/webhook/dashboard")
	public ResponseEntity<WebhookDashboardStats> getDashboardStats() {
		return ResponseEntity.ok(service.getDashboardStats());
	}

	@ApiOperation(value = "Get Event Registry Catalog")
	@GetMapping("/webhook/events")
	public ResponseEntity<List<WebhookEventDefinition>> getEvents() {
		return ResponseEntity.ok(eventRegistryService.getAllEvents());
	}

	@ApiOperation(value = "Get Event Registry Grouped by Module")
	@GetMapping("/webhook/events/grouped")
	public ResponseEntity<Map<String, List<WebhookEventDefinition>>> getEventsGrouped() {
		return ResponseEntity.ok(eventRegistryService.getEventsGroupedByModule());
	}

	@ApiOperation(value = "Simulate / Dispatch Event")
	@PostMapping("/webhook/events/{eventType}/simulate")
	public ResponseEntity<WebhookTestResponse> simulateEvent(
			@PathVariable String eventType,
			@RequestParam(required = false) Long webhookId) {
		return ResponseEntity.ok(service.simulateEvent(eventType, webhookId));
	}

	@ApiOperation(value = "Get Webhook Delivery Logs")
	@GetMapping("/webhook/deliveries")
	public ResponseEntity<List<WebhookDeliveryLog_t>> getDeliveryLogs(
			@RequestParam(required = false) Long webhookId,
			@RequestParam(required = false) String status,
			@RequestParam(required = false) String module,
			@RequestParam(required = false) String search) {
		return ResponseEntity.ok(service.getDeliveryLogs(webhookId, status, module, search));
	}

	@ApiOperation(value = "Get Webhook Delivery Log by ID")
	@GetMapping("/webhook/deliveries/{id}")
	public ResponseEntity<WebhookDeliveryLog_t> getDeliveryLogById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getDeliveryLogById(id));
	}

	@ApiOperation(value = "Retry a Failed Webhook Delivery")
	@PostMapping("/webhook/deliveries/{id}/retry")
	public ResponseEntity<WebhookDeliveryLog_t> retryDelivery(@PathVariable Long id) {
		return ResponseEntity.ok(service.retryDelivery(id));
	}

	@ApiOperation(value = "Get Failed Deliveries and DLQ Items")
	@GetMapping("/webhook/failed")
	public ResponseEntity<List<WebhookDeliveryLog_t>> getFailedDeliveries() {
		return ResponseEntity.ok(service.getFailedDeliveries());
	}
}
