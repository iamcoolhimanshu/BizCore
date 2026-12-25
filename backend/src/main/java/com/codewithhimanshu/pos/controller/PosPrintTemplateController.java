package com.codewithhimanshu.pos.controller;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.pos.entity.PosPrintTemplate;
import com.codewithhimanshu.pos.service.PosPrintTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/pos/templates")
@CrossOrigin("*")
public class PosPrintTemplateController {

	@Autowired
	private PosPrintTemplateService templateService;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	@GetMapping("")
	public ResponseEntity<List<PosPrintTemplate>> getAll(
			@RequestParam(value = "type", required = false) String type,
			@RequestParam(value = "storeId", required = false) Long storeId) {
		return ResponseEntity.ok(templateService.getAll(type, storeId));
	}

	@GetMapping("/active")
	public ResponseEntity<List<PosPrintTemplate>> getActive(
			@RequestParam(value = "type", required = false) String type) {
		return ResponseEntity.ok(templateService.getActive(type));
	}

	@GetMapping("/default")
	public ResponseEntity<PosPrintTemplate> getDefault(
			@RequestParam(value = "type", defaultValue = "INVOICE") String type,
			@RequestParam(value = "storeId", required = false) Long storeId) {
		return templateService.getDefaultTemplate(type, storeId)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.noContent().build());
	}

	@GetMapping("/{id}")
	public ResponseEntity<PosPrintTemplate> getById(@PathVariable Long id) {
		return templateService.getById(id)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}

	@PostMapping("")
	public ResponseEntity<PosPrintTemplate> saveOrUpdate(@RequestBody PosPrintTemplate template) {
		return ResponseEntity.ok(templateService.saveOrUpdate(template));
	}

	@PostMapping("/seed")
	public ResponseEntity<Map<String, Object>> seedDefaults() {
		templateService.seedDefaultTemplatesIfEmpty();
		Map<String, Object> resp = new HashMap<>();
		resp.put("success", true);
		resp.put("message", "Standard templates seeded successfully");
		return ResponseEntity.ok(resp);
	}

	@PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<?> uploadTemplate(
			@RequestParam(value = "file", required = false) MultipartFile file,
			@RequestParam("templateName") String templateName,
			@RequestParam(value = "templateType", defaultValue = "INVOICE") String templateType,
			@RequestParam(value = "fileFormat", required = false) String fileFormat,
			@RequestParam(value = "targetModule", required = false) String targetModule,
			@RequestParam(value = "compatibleEntity", required = false) String compatibleEntity,
			@RequestParam(value = "version", defaultValue = "1.0") String version,
			@RequestParam(value = "initialStatus", defaultValue = "ACTIVE") String initialStatus,
			@RequestParam(value = "description", required = false) String description) {
		try {
			PosPrintTemplate tpl = new PosPrintTemplate();
			tpl.setTemplateName(templateName);
			tpl.setTemplateType(templateType != null && !templateType.trim().isEmpty() ? templateType.toUpperCase() : "INVOICE");
			tpl.setFileFormat(fileFormat != null ? fileFormat : "HTML");
			tpl.setTargetModule(targetModule);
			tpl.setCompatibleEntity(compatibleEntity);
			tpl.setVersion(version != null ? version : "1.0");
			tpl.setDescription(description);
			tpl.setIsActive(!"INACTIVE".equalsIgnoreCase(initialStatus));
			tpl.setIsDefault(false);
			tpl.setIsSystem(false);

			if ("LABEL".equalsIgnoreCase(templateType)) {
				tpl.setPaperSize("50x25mm");
				tpl.setPaperWidth(50.0);
				tpl.setPaperHeight(25.0);
				tpl.setOrientation("LANDSCAPE");
			} else {
				tpl.setPaperSize("80mm");
				tpl.setPaperWidth(80.0);
				tpl.setPaperHeight(0.0);
				tpl.setOrientation("PORTRAIT");
			}

			if (file != null && !file.isEmpty()) {
				String uploadDir = fileUploadProperties.getUploadRoot() + "/templates";
				Path dirPath = Paths.get(uploadDir);
				if (!Files.exists(dirPath)) {
					Files.createDirectories(dirPath);
				}

				String originalName = file.getOriginalFilename();
				if (originalName == null || originalName.isBlank()) {
					originalName = "template_" + System.currentTimeMillis();
				}
				String safeName = UUID.randomUUID().toString().substring(0, 8) + "_" + originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
				Path dest = dirPath.resolve(safeName);
				Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);

				tpl.setFileName(originalName);
				tpl.setFileUrl("/uploads/templates/" + safeName);
				tpl.setFileSize(String.format("%.1f KB", (double) file.getSize() / 1024));

				// If JSON layout file, read content to templateConfig
				if (originalName.toLowerCase().endsWith(".json")) {
					try {
						String content = new String(file.getBytes(), java.nio.charset.StandardCharsets.UTF_8);
						tpl.setTemplateConfig(content);
					} catch (Exception ignored) {}
				}
			}

			PosPrintTemplate saved = templateService.saveOrUpdate(tpl);
			return ResponseEntity.ok(saved);
		} catch (Exception e) {
			Map<String, Object> err = new HashMap<>();
			err.put("success", false);
			err.put("message", "Error uploading template: " + e.getMessage());
			return ResponseEntity.badRequest().body(err);
		}
	}

	@PutMapping("/{id}/set-default")
	public ResponseEntity<PosPrintTemplate> setDefault(@PathVariable Long id) {
		try {
			return ResponseEntity.ok(templateService.setDefault(id));
		} catch (IllegalArgumentException e) {
			return ResponseEntity.notFound().build();
		}
	}

	@PostMapping("/{id}/duplicate")
	public ResponseEntity<PosPrintTemplate> duplicate(@PathVariable Long id) {
		try {
			return ResponseEntity.ok(templateService.duplicate(id));
		} catch (IllegalArgumentException e) {
			return ResponseEntity.notFound().build();
		}
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
		Map<String, Object> resp = new HashMap<>();
		try {
			templateService.delete(id);
			resp.put("success", true);
			resp.put("message", "Template deleted successfully");
			return ResponseEntity.ok(resp);
		} catch (IllegalStateException e) {
			resp.put("success", false);
			resp.put("message", e.getMessage());
			return ResponseEntity.badRequest().body(resp);
		} catch (IllegalArgumentException e) {
			resp.put("success", false);
			resp.put("message", "Template not found");
			return ResponseEntity.notFound().build();
		}
	}
}
