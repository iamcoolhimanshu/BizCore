package com.codewithhimanshu.deals.controller;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.deals.entity.LeadDealTemplate;
import com.codewithhimanshu.deals.service.LeadDealTemplateService;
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
@RequestMapping("/api/crm/templates")
@CrossOrigin("*")
public class LeadDealTemplateController {

	@Autowired
	private LeadDealTemplateService templateService;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	@GetMapping("")
	public ResponseEntity<List<LeadDealTemplate>> getAll(
			@RequestParam(value = "type", required = false) String type) {
		return ResponseEntity.ok(templateService.getAll(type));
	}

	@GetMapping("/active")
	public ResponseEntity<List<LeadDealTemplate>> getActive(
			@RequestParam(value = "type", required = false) String type) {
		return ResponseEntity.ok(templateService.getActive(type));
	}

	@GetMapping("/default")
	public ResponseEntity<LeadDealTemplate> getDefault(
			@RequestParam(value = "type", defaultValue = "LEAD") String type) {
		return templateService.getDefault(type)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.noContent().build());
	}

	@GetMapping("/{id}")
	public ResponseEntity<LeadDealTemplate> getById(@PathVariable Long id) {
		return templateService.getById(id)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}

	@PostMapping("")
	public ResponseEntity<LeadDealTemplate> saveOrUpdate(@RequestBody LeadDealTemplate template) {
		return ResponseEntity.ok(templateService.saveOrUpdate(template));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
		templateService.delete(id);
		Map<String, Object> resp = new HashMap<>();
		resp.put("success", true);
		resp.put("message", "Template deleted successfully");
		return ResponseEntity.ok(resp);
	}

	@PostMapping("/seed")
	public ResponseEntity<Map<String, Object>> seedDefaults() {
		templateService.seedDefaultTemplatesIfEmpty();
		Map<String, Object> resp = new HashMap<>();
		resp.put("success", true);
		resp.put("message", "Standard Lead & Deal blueprints seeded successfully");
		return ResponseEntity.ok(resp);
	}

	@PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<?> uploadTemplate(
			@RequestParam(value = "file", required = false) MultipartFile file,
			@RequestParam("templateName") String templateName,
			@RequestParam(value = "templateType", defaultValue = "LEAD") String templateType,
			@RequestParam(value = "fileFormat", required = false) String fileFormat,
			@RequestParam(value = "targetModule", required = false) String targetModule,
			@RequestParam(value = "compatibleEntity", required = false) String compatibleEntity,
			@RequestParam(value = "version", defaultValue = "1.0") String version,
			@RequestParam(value = "initialStatus", defaultValue = "ACTIVE") String initialStatus,
			@RequestParam(value = "description", required = false) String description) {
		try {
			LeadDealTemplate tpl = new LeadDealTemplate();
			tpl.setTemplateName(templateName);
			tpl.setTemplateType(templateType != null && !templateType.trim().isEmpty() ? templateType.toUpperCase() : "LEAD");
			tpl.setFileFormat(fileFormat != null ? fileFormat : "HTML");
			tpl.setTargetModule(targetModule != null ? targetModule : "Enterprise Sales");
			tpl.setCompatibleEntity(compatibleEntity != null ? compatibleEntity : "Leads & Deals");
			tpl.setVersion(version != null ? version : "1.0");
			tpl.setDescription(description);
			tpl.setIsActive(!"INACTIVE".equalsIgnoreCase(initialStatus));
			tpl.setIsDefault(false);
			tpl.setIsSystem(false);

			if (file != null && !file.isEmpty()) {
				String uploadDir = fileUploadProperties.getUploadRoot() + "/crm_templates";
				File dir = new File(uploadDir);
				if (!dir.exists()) dir.mkdirs();

				String originalFilename = file.getOriginalFilename();
				String ext = (originalFilename != null && originalFilename.contains("."))
						? originalFilename.substring(originalFilename.lastIndexOf("."))
						: ".html";
				String uniqueFileName = UUID.randomUUID().toString() + ext;
				Path destPath = Paths.get(uploadDir, uniqueFileName);

				Files.copy(file.getInputStream(), destPath, StandardCopyOption.REPLACE_EXISTING);

				tpl.setFileName(originalFilename);
				tpl.setFileUrl("/uploads/crm_templates/" + uniqueFileName);
				tpl.setFileSize((file.getSize() / 1024) + " KB");

				if (ext.equalsIgnoreCase(".html") || ext.equalsIgnoreCase(".htm") || ext.equalsIgnoreCase(".txt")) {
					String content = new String(file.getBytes());
					tpl.setTemplateContent(content);
				}
			}

			LeadDealTemplate saved = templateService.saveOrUpdate(tpl);
			return ResponseEntity.ok(saved);
		} catch (Exception e) {
			Map<String, Object> err = new HashMap<>();
			err.put("error", true);
			err.put("message", "Failed to upload template: " + e.getMessage());
			return ResponseEntity.status(500).body(err);
		}
	}
}
