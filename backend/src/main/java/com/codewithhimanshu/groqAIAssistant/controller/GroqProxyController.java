package com.codewithhimanshu.groqAIAssistant.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.codewithhimanshu.groqAIAssistant.service.GroqProxyService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/claude")
public class GroqProxyController {

	@Autowired
	private GroqProxyService groqProxyService;

	@PostMapping("/chat")
	public ResponseEntity<Map<String, Object>> chat(@RequestBody Map<String, Object> request) {
		Map<String, Object> result = new HashMap<>();

		try {
			@SuppressWarnings("unchecked")
			List<Map<String, String>> messages = (List<Map<String, String>>) request.get("messages");

			if (messages == null || messages.isEmpty()) {
				result.put("error", "messages field is required and must not be empty");
				return ResponseEntity.badRequest().body(result);
			}

			String systemPrompt = request.containsKey("systemPrompt") ? (String) request.get("systemPrompt") : null;

			String reply = groqProxyService.chat(messages, systemPrompt);
			result.put("reply", reply);
			result.put("success", true);
			return ResponseEntity.ok(result);

		} catch (IllegalStateException e) {
			result.put("error", e.getMessage());
			result.put("code", "AI_NOT_CONFIGURED");
			return ResponseEntity.status(503).body(result);

		} catch (org.springframework.web.client.HttpClientErrorException e) {
			result.put("error", "AI API error: " + e.getStatusCode() + " - " + e.getResponseBodyAsString());
			return ResponseEntity.status(org.springframework.http.HttpStatus.BAD_GATEWAY).body(result);

		} catch (org.springframework.web.client.HttpServerErrorException e) {
			result.put("error", "AI server error: " + e.getMessage());
			return ResponseEntity.status(502).body(result);

		} catch (Exception e) {
			result.put("error", "Failed to get AI response: " + e.getMessage());
			return ResponseEntity.status(500).body(result);
		}
	}

	@GetMapping("/models")
	public ResponseEntity<Map<String, Object>> getModels(
			@RequestParam(defaultValue = "openai") String provider,
			@RequestParam(required = false) String apiKey) {
		Map<String, Object> res = new HashMap<>();
		try {
			List<String> models = groqProxyService.fetchModels(provider, apiKey);
			res.put("success", true);
			res.put("provider", provider);
			res.put("models", models);
			return ResponseEntity.ok(res);
		} catch (Exception e) {
			res.put("success", false);
			res.put("error", e.getMessage());
			return ResponseEntity.status(500).body(res);
		}
	}

	@PostMapping("/test-connection")
	public ResponseEntity<Map<String, Object>> testConnection(@RequestBody Map<String, String> body) {
		String provider = body.getOrDefault("provider", "openai");
		String apiKey = body.get("apiKey");
		String model = body.get("model");

		Map<String, Object> result = groqProxyService.testConnection(provider, apiKey, model);
		return ResponseEntity.ok(result);
	}
}
