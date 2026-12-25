package com.codewithhimanshu.formextension.controller;

import com.codewithhimanshu.formextension.dto.*;
import com.codewithhimanshu.formextension.entity.*;
import com.codewithhimanshu.formextension.service.FormExtensionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/extension")
@CrossOrigin("*")
@RequiredArgsConstructor
public class FormExtensionController {

	private final FormExtensionService service;

	@PostMapping("/field/create")
	public ResponseEntity<FieldDefinitionResponse> createField(@RequestBody FieldDefinitionRequest req) {
		return ResponseEntity.ok(service.createField(req));
	}

	@PutMapping("/field/update/{id}")
	public ResponseEntity<FieldDefinitionResponse> updateField(@PathVariable Long id,
			@RequestBody FieldDefinitionRequest req) {
		return ResponseEntity.ok(service.updateField(id, req));
	}

	@DeleteMapping("/field/delete/{id}")
	public ResponseEntity<Void> deleteField(@PathVariable Long id) {
		service.deleteField(id);
		return ResponseEntity.noContent().build();
	}

	@GetMapping("/fields/{module}")
	public ResponseEntity<List<FieldDefinitionResponse>> getFields(@PathVariable String module) {
		return ResponseEntity.ok(service.getFieldsByModule(module));
	}

	@PostMapping("/layout/save")
	public ResponseEntity<ExtensionFormLayout> saveLayout(@RequestBody LayoutSaveRequest req) {
		return ResponseEntity.ok(service.saveLayout(req));
	}

	@PutMapping("/layout/update/{id}")
	public ResponseEntity<ExtensionFormLayout> updateLayout(@PathVariable Long id, @RequestBody LayoutSaveRequest req) {
		return ResponseEntity.ok(service.updateLayout(id, req));
	}

	@GetMapping("/layout/{module}")
	public ResponseEntity<List<ExtensionFormLayout>> getLayout(@PathVariable String module) {
		return ResponseEntity.ok(service.getLayout(module));
	}

	@GetMapping("/meta/{module}")
	public ResponseEntity<FormMetaResponse> getFormMeta(@PathVariable String module) {
		return ResponseEntity.ok(service.getFormMeta(module));
	}

	@PostMapping("/data/save")
	public ResponseEntity<Map<String, String>> saveData(@RequestBody ExtensionDataSaveRequest req) {
		return ResponseEntity.ok(service.saveExtensionData(req));
	}

	@GetMapping("/data/{module}/{recordId}")
	public ResponseEntity<Map<String, String>> getData(@PathVariable String module, @PathVariable Long recordId) {
		return ResponseEntity.ok(service.getExtensionData(module, recordId));
	}

	@DeleteMapping("/data/{module}/{recordId}")
	public ResponseEntity<Void> deleteData(@PathVariable String module, @PathVariable Long recordId) {
		service.deleteExtensionData(module, recordId);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/dropdown/{masterCode}")
	public ResponseEntity<List<ExtensionDropdownMaster>> saveDropdownOptions(@PathVariable String masterCode,
			@RequestBody List<DropdownOptionDto> options) {
		return ResponseEntity.ok(service.saveDropdownOptions(masterCode, options));
	}

	@GetMapping("/dropdown/{masterCode}")
	public ResponseEntity<List<DropdownOptionDto>> getDropdownOptions(@PathVariable String masterCode) {
		return ResponseEntity.ok(service.getDropdownOptions(masterCode));
	}

	@PostMapping("/visibility/save")
	public ResponseEntity<ExtensionFieldVisibility> saveVisibilityRule(@RequestBody ExtensionFieldVisibility rule) {
		return ResponseEntity.ok(service.saveVisibilityRule(rule));
	}

	@GetMapping("/visibility/{module}")
	public ResponseEntity<List<VisibilityRuleDto>> getVisibilityRules(@PathVariable String module) {
		return ResponseEntity.ok(service.getVisibilityRules(module));
	}

	@GetMapping("/audit/{module}/{recordId}")
	public ResponseEntity<List<ExtensionAuditLog>> getAuditLog(@PathVariable String module,
			@PathVariable Long recordId) {
		return ResponseEntity.ok(service.getAuditLog(module, recordId));
	}

	@PostMapping("/validate/{module}")
	public ResponseEntity<?> validateData(@PathVariable String module, @RequestBody Map<String, String> fieldValues) {
		try {
			service.validateFieldValues(module.toUpperCase(), fieldValues, null);
			return ResponseEntity.ok(Map.of("valid", true));
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("valid", false, "errors", e.getMessage()));
		}
	}
}
