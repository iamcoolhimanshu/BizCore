package com.codewithhimanshu.formextension.controller;

import com.codewithhimanshu.formextension.dto.ExtensionDataSaveRequest;
import com.codewithhimanshu.formextension.service.FormExtensionService;
import com.codewithhimanshu.demo.Services.DealsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/deals-extension")
@CrossOrigin("*")
@RequiredArgsConstructor
public class DealsExtensionController {

	private static final String MODULE = "DEALS";

	private final DealsService dealsService;
	private final FormExtensionService extensionService;

	@GetMapping("/{dealId}/data")
	public ResponseEntity<Map<String, String>> getDealExtensionData(@PathVariable Long dealId) {
		return ResponseEntity.ok(extensionService.getExtensionData(MODULE, dealId));
	}

	@PostMapping("/data/save")
	public ResponseEntity<Map<String, String>> saveDealExtensionData(@RequestBody ExtensionDataSaveRequest req) {
		req.setModuleName(MODULE);
		return ResponseEntity.ok(extensionService.saveExtensionData(req));
	}

	@DeleteMapping("/{dealId}/ext")
	public ResponseEntity<Void> deleteDealExtensionData(@PathVariable Long dealId) {
		extensionService.deleteExtensionData(MODULE, dealId);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/validate")
	public ResponseEntity<?> validateDealExtensionData(@RequestBody Map<String, String> fieldValues) {
		try {
			extensionService.validateFieldValues(MODULE, fieldValues, null);
			return ResponseEntity.ok(Map.of("valid", true));
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("valid", false, "errors", e.getMessage()));
		}
	}

	@GetMapping("/{dealId}/audit")
	public ResponseEntity<?> getDealAuditLog(@PathVariable Long dealId) {
		return ResponseEntity.ok(extensionService.getAuditLog(MODULE, dealId));
	}
}
