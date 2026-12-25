package com.codewithhimanshu.i18n.controller;

import com.codewithhimanshu.i18n.entity.ExchangeRateSchedulerConfig;
import com.codewithhimanshu.i18n.entity.LocaleConfig;
import com.codewithhimanshu.i18n.service.I18nService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/i18n")
@CrossOrigin("*")
public class I18nController {

	@Autowired
	private I18nService service;

	@GetMapping("/locales")
	public ResponseEntity<List<LocaleConfig>> getAllLocales() {
		return ResponseEntity.ok(service.getAllLocales());
	}

	@GetMapping("/locales/active")
	public ResponseEntity<List<LocaleConfig>> getActiveLocales() {
		return ResponseEntity.ok(service.getActiveLocales());
	}

	@GetMapping("/locales/{id}")
	public ResponseEntity<LocaleConfig> getLocaleById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getLocaleById(id));
	}

	@PostMapping("/locales")
	public ResponseEntity<?> createLocale(@RequestBody LocaleConfig locale) {
		try {
			return ResponseEntity.status(HttpStatus.CREATED).body(service.createLocale(locale));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	@PutMapping("/locales/{id}")
	public ResponseEntity<LocaleConfig> updateLocale(@PathVariable Long id, @RequestBody LocaleConfig locale) {
		return ResponseEntity.ok(service.updateLocale(id, locale));
	}

	@DeleteMapping("/locales/{id}")
	public ResponseEntity<Void> deleteLocale(@PathVariable Long id) {
		service.deleteLocale(id);
		return ResponseEntity.noContent().build();
	}

	@GetMapping("/scheduler")
	public ResponseEntity<List<ExchangeRateSchedulerConfig>> getAllSchedulerConfigs() {
		return ResponseEntity.ok(service.getAllSchedulerConfigs());
	}

	@PostMapping("/scheduler")
	public ResponseEntity<ExchangeRateSchedulerConfig> createSchedulerConfig(
			@RequestBody ExchangeRateSchedulerConfig config) {
		return ResponseEntity.status(HttpStatus.CREATED).body(service.saveSchedulerConfig(config));
	}

	@PutMapping("/scheduler/{id}")
	public ResponseEntity<ExchangeRateSchedulerConfig> updateSchedulerConfig(@PathVariable Long id,
			@RequestBody ExchangeRateSchedulerConfig config) {
		return ResponseEntity.ok(service.updateSchedulerConfig(id, config));
	}

	@DeleteMapping("/scheduler/{id}")
	public ResponseEntity<Void> deleteSchedulerConfig(@PathVariable Long id) {
		service.deleteSchedulerConfig(id);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/scheduler/trigger")
	public ResponseEntity<Map<String, Object>> triggerManualFetch() {
		return ResponseEntity.ok(service.triggerManualFetch());
	}
}
