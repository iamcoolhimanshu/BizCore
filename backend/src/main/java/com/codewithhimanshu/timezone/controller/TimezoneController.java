package com.codewithhimanshu.timezone.controller;

import com.codewithhimanshu.timezone.dto.TimezoneOptionDto;
import com.codewithhimanshu.timezone.dto.TimezonePreferenceDto;
import com.codewithhimanshu.timezone.service.TimezoneService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/timezone")
@CrossOrigin("*")
public class TimezoneController {

	@Autowired
	private TimezoneService service;

	/** Get the current user's timezone preferences (auto-creates defaults). */
	@GetMapping("/preferences")
	public ResponseEntity<TimezonePreferenceDto> getPreferences() {
		return ResponseEntity.ok(service.getPreferences());
	}

	/** Save / update the current user's timezone preferences. */
	@PostMapping("/preferences")
	public ResponseEntity<?> savePreferences(@RequestBody TimezonePreferenceDto dto) {
		try {
			return ResponseEntity.ok(service.savePreferences(dto));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	/**
	 * List supported timezones. Pass ?common=true to get only the curated common
	 * timezones.
	 */
	@GetMapping("/zones")
	public ResponseEntity<List<TimezoneOptionDto>> getZones(
			@RequestParam(value = "common", defaultValue = "false") boolean common) {
		return ResponseEntity.ok(service.getZones(common));
	}

	/** Server-side reference: current UTC time + the same instant in a zone. */
	@GetMapping("/now")
	public ResponseEntity<Map<String, Object>> getNow(
			@RequestParam(value = "zone", required = false) String zone) {
		return ResponseEntity.ok(service.getNow(zone));
	}
}
