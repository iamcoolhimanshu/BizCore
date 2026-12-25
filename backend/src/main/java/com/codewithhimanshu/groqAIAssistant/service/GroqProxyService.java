package com.codewithhimanshu.groqAIAssistant.service;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class GroqProxyService {

	private static final Logger log = LoggerFactory.getLogger(GroqProxyService.class);

	@Value("${GROQ_API_KEY:}")
	private String groqApiKey;

	@Value("${model:llama-3.1-8b-instant}")
	private String model;

	@Autowired
	private AppUserServiceImpl appUserService;

	private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
	private static final String GROQ_MODELS_URL = "https://api.groq.com/openai/v1/models";
	private static final String OPENAI_URL = "https://api.openai.com/v1/chat/completions";
	private static final String OPENAI_MODELS_URL = "https://api.openai.com/v1/models";
	private static final String GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";
	private static final String GEMINI_MODELS_URL = "https://generativelanguage.googleapis.com/v1beta/models?key=%s";

	private final RestTemplate restTemplate = new RestTemplate();

	public boolean isValidKey(String key) {
		if (key == null || key.isBlank())
			return false;
		String trimmed = key.trim();
		return !trimmed.startsWith("xxxx") && !trimmed.contains("•") && !trimmed.matches("^x{4,}.*");
	}

	public static boolean isInvalidGroqChatModel(String m) {
		if (m == null || m.isBlank() || "auto".equalsIgnoreCase(m)) return true;
		String lower = m.toLowerCase().trim();
		return lower.contains("whisper")
				|| lower.contains("orpheus")
				|| lower.contains("canopylabs")
				|| lower.contains("audio")
				|| lower.contains("tts")
				|| lower.contains("transcription")
				|| lower.contains("guard")
				|| lower.contains("safeguard")
				|| lower.contains("vision")
				|| lower.contains("embed")
				|| lower.contains("qwen-2.5-32b");
	}

	// ── Checks if the logged-in user has AI keys configured ──────────────────
	public boolean userHasAiKey() {
		try {
			AppUser user = appUserService.getLoggedInUser();
			return isValidKey(user.getAiOpenaiKey())
					|| isValidKey(user.getAiGoogleApiKey())
					|| isValidKey(user.getAiGroqKey());
		} catch (Exception e) {
			return false;
		}
	}

	// ── Main Chat with Smart Failover & Provider Preference ──────────────────
	public String chat(List<Map<String, String>> messages, String systemPrompt) {
		AppUser user = null;
		try {
			user = appUserService.getLoggedInUser();
		} catch (Exception ignored) {
		}

		String preferred = "AUTO";
		if (user != null && user.getAiPreferredProvider() != null && !user.getAiPreferredProvider().isBlank()) {
			preferred = user.getAiPreferredProvider().trim().toUpperCase();
		}

		// Determine candidate order based on preference and available keys
		List<String> candidates = new ArrayList<>();
		if ("OPENAI".equalsIgnoreCase(preferred)) {
			candidates.add("OPENAI");
			candidates.add("GROQ");
			candidates.add("GEMINI");
		} else if ("GEMINI".equalsIgnoreCase(preferred)) {
			candidates.add("GEMINI");
			candidates.add("OPENAI");
			candidates.add("GROQ");
		} else if ("GROQ".equalsIgnoreCase(preferred)) {
			candidates.add("GROQ");
			candidates.add("OPENAI");
			candidates.add("GEMINI");
		} else {
			// AUTO: Prioritize OpenAI (most capable), then Groq (fastest), then Gemini
			candidates.add("OPENAI");
			candidates.add("GROQ");
			candidates.add("GEMINI");
		}
		candidates.add("SERVER_GROQ");

		List<String> failureLogs = new ArrayList<>();

		for (String prov : candidates) {
			try {
				if ("OPENAI".equals(prov)) {
					if (user != null && isValidKey(user.getAiOpenaiKey())) {
						String userKey = user.getAiOpenaiKey().trim();
						String openaiModel = (user.getAiOpenaiModel() != null && !user.getAiOpenaiModel().isBlank()
								&& !"auto".equalsIgnoreCase(user.getAiOpenaiModel()))
								? user.getAiOpenaiModel().trim()
								: "gpt-4o-mini";
						return chatWithOpenAiCompat(OPENAI_URL, openaiModel, userKey, messages, systemPrompt);
					}
				} else if ("GROQ".equals(prov)) {
					if (user != null && isValidKey(user.getAiGroqKey())) {
						String userKey = user.getAiGroqKey().trim();
						String groqModel = user.getAiGroqModel();
						if (isInvalidGroqChatModel(groqModel)) {
							groqModel = getAutoDetectedGroqModel(userKey);
						}
						return chatWithOpenAiCompat(GROQ_URL, groqModel, userKey, messages, systemPrompt);
					}
				} else if ("GEMINI".equals(prov)) {
					if (user != null && isValidKey(user.getAiGoogleApiKey())) {
						String geminiModel = (user.getAiGeminiModel() != null && !user.getAiGeminiModel().isBlank()
								&& !"auto".equalsIgnoreCase(user.getAiGeminiModel()))
								? user.getAiGeminiModel().trim()
								: "gemini-1.5-flash";
						return chatWithGemini(messages, systemPrompt, user.getAiGoogleApiKey().trim(), geminiModel);
					}
				} else if ("SERVER_GROQ".equals(prov)) {
					if (isValidKey(groqApiKey)) {
						String serverKey = groqApiKey.trim();
						String serverModel = model;
						if (isInvalidGroqChatModel(serverModel)) {
							serverModel = getAutoDetectedGroqModel(serverKey);
						}
						return chatWithOpenAiCompat(GROQ_URL, serverModel, serverKey, messages, systemPrompt);
					}
				}
			} catch (Exception e) {
				String errMsg = prov + " failed: " + (e.getMessage() != null ? e.getMessage() : e.toString());
				log.warn("AI candidate provider failed, trying next fallback: {}", errMsg);
				failureLogs.add(errMsg);
			}
		}

		if (!failureLogs.isEmpty()) {
			throw new RuntimeException("AI provider error: " + String.join(" | ", failureLogs));
		}

		throw new IllegalStateException(
				"AI is not configured. Please set your API keys in System Settings → AI Configuration.");
	}

	// ── Gemini (Google) ──────────────────────────────────────────────────────
	@SuppressWarnings("unchecked")
	private String chatWithGemini(List<Map<String, String>> messages, String systemPrompt, String apiKey,
			String geminiModel) {
		String cleanModel = geminiModel.startsWith("models/") ? geminiModel.substring(7) : geminiModel;
		String url = String.format(GEMINI_URL, cleanModel, apiKey);

		List<Map<String, Object>> contents = new ArrayList<>();

		if (systemPrompt != null && !systemPrompt.isBlank()) {
			Map<String, Object> sysPart = new HashMap<>();
			sysPart.put("role", "user");
			sysPart.put("parts", List.of(Map.of("text", systemPrompt)));
			contents.add(sysPart);
			Map<String, Object> sysReply = new HashMap<>();
			sysReply.put("role", "model");
			sysReply.put("parts", List.of(Map.of("text", "Understood. I will follow those instructions.")));
			contents.add(sysReply);
		}

		for (Map<String, String> msg : messages) {
			String role = "user".equalsIgnoreCase(msg.get("role")) ? "user" : "model";
			Map<String, Object> part = new HashMap<>();
			part.put("role", role);
			part.put("parts", List.of(Map.of("text", msg.getOrDefault("content", ""))));
			contents.add(part);
		}

		Map<String, Object> body = new HashMap<>();
		body.put("contents", contents);
		body.put("generationConfig", Map.of("maxOutputTokens", 1500, "temperature", 0.7));

		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);

		HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
		ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);

		Map<String, Object> responseBody = response.getBody();
		if (responseBody == null)
			throw new RuntimeException("Empty response from Gemini API");

		List<Map<String, Object>> candidates = (List<Map<String, Object>>) responseBody.get("candidates");
		if (candidates == null || candidates.isEmpty())
			throw new RuntimeException("No candidates returned from Gemini");

		Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
		List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
		return parts.get(0).getOrDefault("text", "Sorry, I couldn't process that.").toString();
	}

	// ── OpenAI-compatible (Groq, OpenAI) ────────────────────────────────────
	@SuppressWarnings("unchecked")
	private String chatWithOpenAiCompat(String url, String modelName, String apiKey, List<Map<String, String>> messages,
			String systemPrompt) {
		List<Map<String, String>> fullMessages = new ArrayList<>();
		if (systemPrompt != null && !systemPrompt.isBlank()) {
			fullMessages.add(Map.of("role", "system", "content", systemPrompt));
		}
		fullMessages.addAll(messages);

		Map<String, Object> body = new HashMap<>();
		body.put("model", modelName);
		body.put("max_tokens", 1500);
		body.put("temperature", 0.7);
		body.put("messages", fullMessages);

		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);
		headers.set("Authorization", "Bearer " + apiKey);

		HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
		ResponseEntity<Map> response;
		try {
			response = restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);
		} catch (HttpClientErrorException e) {
			if (url.contains("groq.com")) {
				String errBody = e.getResponseBodyAsString().toLowerCase();
				log.warn("Groq chat error with model '{}' (HTTP {}): {}", modelName, e.getStatusCode(), errBody);
				if (!"qwen/qwen3.8-27b".equalsIgnoreCase(modelName)) {
					log.info("Auto-recovering Groq request with fallback: qwen/qwen3.8-27b");
					return chatWithOpenAiCompat(url, "qwen/qwen3.8-27b", apiKey, messages, systemPrompt);
				} else if (!"allam-2-7b".equalsIgnoreCase(modelName)) {
					log.info("Auto-recovering Groq request with fallback: allam-2-7b");
					return chatWithOpenAiCompat(url, "allam-2-7b", apiKey, messages, systemPrompt);
				}
			}
			throw e;
		}

		Map<String, Object> responseBody = response.getBody();
		if (responseBody == null)
			throw new RuntimeException("Empty response from AI API");

		List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
		if (choices == null || choices.isEmpty())
			throw new RuntimeException("No choices returned in AI response");

		Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
		Object content = message.get("content");
		return content != null ? content.toString() : "Sorry, I couldn't process that.";
	}

	// ── Dynamic Model Discovery ─────────────────────────────────────────────
	@SuppressWarnings("unchecked")
	public List<String> fetchModels(String provider, String apiKey) {
		String cleanProv = (provider != null ? provider : "openai").trim().toLowerCase();
		String effectiveKey = getEffectiveKey(cleanProv, apiKey);

		if (effectiveKey == null || effectiveKey.isBlank()) {
			return getDefaultModelsFor(cleanProv);
		}

		try {
			if ("openai".equals(cleanProv)) {
				HttpHeaders headers = new HttpHeaders();
				headers.set("Authorization", "Bearer " + effectiveKey);
				HttpEntity<?> entity = new HttpEntity<>(headers);
				ResponseEntity<Map> resp = restTemplate.exchange(OPENAI_MODELS_URL, HttpMethod.GET, entity, Map.class);
				if (resp.getBody() != null && resp.getBody().containsKey("data")) {
					List<Map<String, Object>> list = (List<Map<String, Object>>) resp.getBody().get("data");
					Set<String> validChatModels = new LinkedHashSet<>();
					for (Map<String, Object> m : list) {
						String id = String.valueOf(m.get("id")).toLowerCase();
						if ((id.startsWith("gpt-") || id.startsWith("o1") || id.startsWith("o3") || id.startsWith("o4")
								|| id.startsWith("chatgpt-"))
								&& !id.contains("realtime") && !id.contains("audio") && !id.contains("transcription")
								&& !id.contains("tts") && !id.contains("embedding") && !id.contains("moderation")
								&& !id.contains("instruct") && !id.contains("search") && !id.contains("similarity")) {
							validChatModels.add(String.valueOf(m.get("id")));
						}
					}
					List<String> sorted = sortOpenAiModels(validChatModels);
					if (!sorted.isEmpty()) {
						return sorted;
					}
				}
			} else if ("gemini".equals(cleanProv) || "google".equals(cleanProv)) {
				String url = String.format(GEMINI_MODELS_URL, effectiveKey);
				ResponseEntity<Map> resp = restTemplate.exchange(url, HttpMethod.GET, null, Map.class);
				if (resp.getBody() != null && resp.getBody().containsKey("models")) {
					List<Map<String, Object>> list = (List<Map<String, Object>>) resp.getBody().get("models");
					List<String> detected = new ArrayList<>();
					for (Map<String, Object> m : list) {
						List<String> methods = (List<String>) m.get("supportedGenerationMethods");
						if (methods != null && methods.contains("generateContent")) {
							String name = String.valueOf(m.get("name"));
							if (name.startsWith("models/")) {
								name = name.substring(7);
							}
							detected.add(name);
						}
					}
					List<String> sorted = sortGeminiModels(detected);
					if (!sorted.isEmpty()) {
						return sorted;
					}
				}
			} else if ("groq".equals(cleanProv)) {
				HttpHeaders headers = new HttpHeaders();
				headers.set("Authorization", "Bearer " + effectiveKey);
				HttpEntity<?> entity = new HttpEntity<>(headers);
				ResponseEntity<Map> resp = restTemplate.exchange(GROQ_MODELS_URL, HttpMethod.GET, entity, Map.class);
				if (resp.getBody() != null && resp.getBody().containsKey("data")) {
					List<Map<String, Object>> list = (List<Map<String, Object>>) resp.getBody().get("data");
					List<String> detected = new ArrayList<>();
					for (Map<String, Object> m : list) {
						Object idObj = m.get("id");
						Boolean active = (Boolean) m.getOrDefault("active", true);
						if (idObj != null && (active == null || active)) {
							String idStr = idObj.toString().trim();
							if (isInvalidGroqChatModel(idStr)) {
								continue;
							}
							detected.add(idStr);
						}
					}
					List<String> sorted = sortGroqModels(detected);
					if (!sorted.isEmpty()) {
						return sorted;
					}
				}
			}
		} catch (Exception e) {
			log.info("Live model detection from {} API failed ({}), using curated list", cleanProv, e.getMessage());
		}

		return getDefaultModelsFor(cleanProv);
	}

	// ── Connection Tester ───────────────────────────────────────────────────
	public Map<String, Object> testConnection(String provider, String apiKey, String modelName) {
		Map<String, Object> res = new HashMap<>();
		String cleanProv = (provider != null ? provider : "openai").trim().toLowerCase();
		String effectiveKey = getEffectiveKey(cleanProv, apiKey);

		if (effectiveKey == null || effectiveKey.isBlank() || !isValidKey(effectiveKey)) {
			res.put("success", false);
			res.put("error", "No valid API key provided or saved for " + provider);
			return res;
		}

		long start = System.currentTimeMillis();
		try {
			if ("openai".equals(cleanProv)) {
				String m = (modelName != null && !modelName.isBlank() && !"auto".equalsIgnoreCase(modelName)) ? modelName.trim() : "gpt-4o-mini";
				List<Map<String, String>> testMsgs = List.of(Map.of("role", "user", "content", "Say hello in one word."));
				chatWithOpenAiCompat(OPENAI_URL, m, effectiveKey, testMsgs, "You are a test ping.");
			} else if ("gemini".equals(cleanProv) || "google".equals(cleanProv)) {
				String m = (modelName != null && !modelName.isBlank() && !"auto".equalsIgnoreCase(modelName)) ? modelName.trim() : "gemini-1.5-flash";
				List<Map<String, String>> testMsgs = List.of(Map.of("role", "user", "content", "Say hello in one word."));
				chatWithGemini(testMsgs, "You are a test ping.", effectiveKey, m);
			} else if ("groq".equals(cleanProv)) {
				String m = (modelName != null && !modelName.isBlank() && !isInvalidGroqChatModel(modelName))
						? modelName.trim() : "qwen/qwen3.8-27b";
				List<Map<String, String>> testMsgs = List.of(Map.of("role", "user", "content", "Say hello in one word."));
				try {
					chatWithOpenAiCompat(GROQ_URL, m, effectiveKey, testMsgs, "You are a test ping.");
				} catch (Exception ex) {
					// Fallback if specific model is decommissioned or unavailable
					chatWithOpenAiCompat(GROQ_URL, "qwen/qwen3.8-27b", effectiveKey, testMsgs, "You are a test ping.");
				}
			} else {
				res.put("success", false);
				res.put("error", "Unsupported provider: " + provider);
				return res;
			}

			long latency = System.currentTimeMillis() - start;
			List<String> models = fetchModels(cleanProv, effectiveKey);

			res.put("success", true);
			res.put("message", "Connection verified successfully! Response latency: " + latency + "ms");
			res.put("latencyMs", latency);
			res.put("detectedModels", models);
			return res;

		} catch (HttpClientErrorException e) {
			long latency = System.currentTimeMillis() - start;
			int code = e.getRawStatusCode();
			String body = e.getResponseBodyAsString();
			String advice = "Please check your API key and permissions.";
			if (code == 403 && body.toLowerCase().contains("billing")) {
				advice = "Google AI Studio billing required: Upgrade at https://aistudio.google.com/billing or use OpenAI / Groq.";
			} else if (code == 401) {
				advice = "Invalid API key or unauthorized project access.";
			} else if (code == 429) {
				advice = "Rate limit or usage quota exceeded for this account.";
			}
			res.put("success", false);
			res.put("statusCode", code);
			res.put("error", "API Error " + code + ": " + (body.length() > 200 ? body.substring(0, 200) + "..." : body));
			res.put("advice", advice);
			res.put("latencyMs", latency);
			return res;

		} catch (Exception e) {
			long latency = System.currentTimeMillis() - start;
			res.put("success", false);
			res.put("error", "Connection failed: " + e.getMessage());
			res.put("latencyMs", latency);
			return res;
		}
	}

	private String getEffectiveKey(String provider, String apiKey) {
		if (isValidKey(apiKey)) {
			return apiKey.trim();
		}
		try {
			AppUser user = appUserService.getLoggedInUser();
			if (user != null) {
				if ("openai".equals(provider) && isValidKey(user.getAiOpenaiKey())) {
					return user.getAiOpenaiKey().trim();
				}
				if (("gemini".equals(provider) || "google".equals(provider)) && isValidKey(user.getAiGoogleApiKey())) {
					return user.getAiGoogleApiKey().trim();
				}
				if ("groq".equals(provider) && isValidKey(user.getAiGroqKey())) {
					return user.getAiGroqKey().trim();
				}
			}
		} catch (Exception ignored) {
		}
		if ("groq".equals(provider) && isValidKey(groqApiKey)) {
			return groqApiKey.trim();
		}
		return null;
	}

	private List<String> sortOpenAiModels(Set<String> detected) {
		List<String> priority = List.of(
			"gpt-4o-mini",
			"gpt-4o",
			"gpt-4.1-mini",
			"gpt-4.1",
			"o3-mini",
			"o1-mini",
			"gpt-4-turbo",
			"gpt-4",
			"gpt-3.5-turbo"
		);
		List<String> result = new ArrayList<>();
		for (String p : priority) {
			for (String d : detected) {
				if (d.equalsIgnoreCase(p) && !result.contains(d)) {
					result.add(d);
				}
			}
		}
		for (String d : detected) {
			if (!result.contains(d)) {
				result.add(d);
			}
		}
		return result;
	}

	private List<String> sortGeminiModels(List<String> detected) {
		List<String> priority = List.of(
			"gemini-2.5-flash",
			"gemini-2.0-flash",
			"gemini-1.5-flash",
			"gemini-1.5-pro",
			"gemini-2.0-pro-exp",
			"gemini-pro"
		);
		List<String> result = new ArrayList<>();
		for (String p : priority) {
			for (String d : detected) {
				if (d.equalsIgnoreCase(p) && !result.contains(d)) {
					result.add(d);
				}
			}
		}
		for (String d : detected) {
			if (!result.contains(d)) {
				result.add(d);
			}
		}
		return result;
	}

	private List<String> sortGroqModels(List<String> detected) {
		List<String> priority = List.of(
			"qwen/qwen3.8-27b",
			"allam-2-7b",
			"openai/gpt-oss-120b",
			"openai/gpt-oss-20b",
			"llama-3.3-70b-versatile",
			"llama-3.1-8b-instant"
		);
		List<String> result = new ArrayList<>();
		for (String p : priority) {
			for (String d : detected) {
				if (d.equalsIgnoreCase(p) && !result.contains(d) && !isInvalidGroqChatModel(d)) {
					result.add(d);
				}
			}
		}
		for (String d : detected) {
			if (!result.contains(d) && !isInvalidGroqChatModel(d)) {
				result.add(d);
			}
		}
		if (result.isEmpty()) {
			return new ArrayList<>(priority);
		}
		return result;
	}

	private List<String> getDefaultModelsFor(String provider) {
		if ("openai".equals(provider)) {
			return List.of("gpt-4o-mini", "gpt-4o", "gpt-4.1-mini", "gpt-4.1", "o3-mini", "gpt-4-turbo", "gpt-3.5-turbo");
		}
		if ("gemini".equals(provider) || "google".equals(provider)) {
			return List.of("gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.5-flash", "gemini-pro");
		}
		return List.of("qwen/qwen3.8-27b", "allam-2-7b", "openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.3-70b-versatile", "llama-3.1-8b-instant");
	}

	@SuppressWarnings("unchecked")
	private String getAutoDetectedGroqModel(String apiKey) {
		try {
			List<String> models = fetchModels("groq", apiKey);
			if (models != null && !models.isEmpty()) {
				for (String m : models) {
					if (!isInvalidGroqChatModel(m)) {
						return m;
					}
				}
			}
		} catch (Exception ignored) {
		}
		return "qwen/qwen3.8-27b";
	}
}
