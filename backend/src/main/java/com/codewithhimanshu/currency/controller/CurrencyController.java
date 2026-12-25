package com.codewithhimanshu.currency.controller;

import com.codewithhimanshu.currency.entity.CurrencyAuditLog;
import com.codewithhimanshu.currency.entity.CurrencyMaster;
import com.codewithhimanshu.currency.entity.ExchangeRate;
import com.codewithhimanshu.currency.service.CurrencyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/currency")
@CrossOrigin("*")
public class CurrencyController {

	@Autowired
	private CurrencyService service;

	@GetMapping("/master")
	public ResponseEntity<List<CurrencyMaster>> getAllCurrencies() {
		return ResponseEntity.ok(service.getAllCurrencies());
	}

	@GetMapping("/master/active")
	public ResponseEntity<List<CurrencyMaster>> getActiveCurrencies() {
		return ResponseEntity.ok(service.getActiveCurrencies());
	}

	@GetMapping("/master/{id}")
	public ResponseEntity<CurrencyMaster> getCurrencyById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getCurrencyById(id));
	}

	@PostMapping("/master")
	public ResponseEntity<?> createCurrency(@RequestBody CurrencyMaster currency) {
		try {
			return ResponseEntity.status(HttpStatus.CREATED).body(service.createCurrency(currency));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	@PutMapping("/master/{id}")
	public ResponseEntity<?> updateCurrency(@PathVariable Long id, @RequestBody CurrencyMaster currency) {
		try {
			return ResponseEntity.ok(service.updateCurrency(id, currency));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	@DeleteMapping("/master/{id}")
	public ResponseEntity<?> deleteCurrency(@PathVariable Long id) {
		try {
			service.deleteCurrency(id);
			return ResponseEntity.noContent().build();
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	@GetMapping("/master/base")
	public ResponseEntity<Map<String, String>> getBaseCurrency() {
		return ResponseEntity.ok(Map.of("baseCurrency", service.getBaseCurrencyCode()));
	}

	@GetMapping("/rates")
	public ResponseEntity<List<ExchangeRate>> getAllRates() {
		return ResponseEntity.ok(service.getAllRates());
	}

	@GetMapping("/rates/{id}")
	public ResponseEntity<ExchangeRate> getRateById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getRateById(id));
	}

	@PostMapping("/rates")
	public ResponseEntity<?> createRate(@RequestBody ExchangeRate rate) {
		try {
			return ResponseEntity.status(HttpStatus.CREATED).body(service.createRate(rate));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	@PutMapping("/rates/{id}")
	public ResponseEntity<?> updateRate(@PathVariable Long id, @RequestBody ExchangeRate rate) {
		try {
			return ResponseEntity.ok(service.updateRate(id, rate));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	@DeleteMapping("/rates/{id}")
	public ResponseEntity<?> deleteRate(@PathVariable Long id) {
		try {
			service.deleteRate(id);
			return ResponseEntity.noContent().build();
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	@GetMapping("/rates/active")
	public ResponseEntity<?> getActiveRate(@RequestParam String from, @RequestParam String to) {
		try {
			BigDecimal rate = service.getActiveRate(from, to);
			return ResponseEntity.ok(Map.of("from", from, "to", to, "rate", rate));
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
		}
	}

	@GetMapping("/rates/history")
	public ResponseEntity<List<ExchangeRate>> getRateHistory(@RequestParam String from, @RequestParam String to) {
		return ResponseEntity.ok(service.getRateHistory(from, to));
	}

	@PostMapping("/convert")
	public ResponseEntity<?> convert(@RequestBody Map<String, Object> body) {
		try {
			BigDecimal amount = new BigDecimal(body.get("amount").toString());
			String from = body.get("from").toString();
			String to = body.get("to").toString();
			return ResponseEntity.ok(service.convertApi(amount, from, to));
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(Map.of("error", e.getMessage()));
		}
	}

	@GetMapping("/audit")
	public ResponseEntity<List<CurrencyAuditLog>> getAllAuditLogs() {
		return ResponseEntity.ok(service.getAllAuditLogs());
	}

	@GetMapping("/audit/{entityType}/{entityId}")
	public ResponseEntity<List<CurrencyAuditLog>> getEntityAuditLog(@PathVariable String entityType,
			@PathVariable Long entityId) {
		return ResponseEntity.ok(service.getAuditLog(entityType, entityId));
	}
}