package com.codewithhimanshu.templates.controller;

import com.codewithhimanshu.templates.entity.EmailTemplate;
import com.codewithhimanshu.templates.service.EmailTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import com.codewithhimanshu.config.FileUploadProperties;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.Map;

@RestController
@RequestMapping("/Templates")
@CrossOrigin("*")
public class EmailTemplateController {

    @Autowired
    private EmailTemplateService service;

    @Autowired
    private FileUploadProperties fileUploadProperties;

    /** GET /Templates  — all templates (optionally filter by type or module) */
    @GetMapping("")
    public List<EmailTemplate> getAll(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String module,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String createdBy) {
        if (search != null && !search.isBlank()) return service.search(search);
        if (type != null && !type.isBlank()) return service.getByType(type);
        if (module != null && !module.isBlank()) return service.getByModule(module);
        if (createdBy != null && !createdBy.isBlank()) return service.getByCreatedBy(createdBy);
        List<EmailTemplate> all = service.getAll();
        if (all.isEmpty()) {
            service.seedDefaultLeadErpReport();
            all = service.getAll();
        }
        return all;
    }

    /** GET /Templates/favorites */
    @GetMapping("/favorites")
    public List<EmailTemplate> getFavorites() {
        return service.getFavorites();
    }

    /** GET /Templates/public */
    @GetMapping("/public")
    public List<EmailTemplate> getPublic() {
        return service.getPublic();
    }

    /** GET /Templates/shared */
    @GetMapping("/shared")
    public List<EmailTemplate> getShared() {
        return service.getShared();
    }

    /** GET /Templates/{id} */
    @GetMapping("/{id}")
    public EmailTemplate getById(@PathVariable Long id) {
        return service.getById(id);
    }

    /** POST /Templates  — create new template */
    @PostMapping("")
    public EmailTemplate create(@RequestBody EmailTemplate template) {
        return service.create(template);
    }

    /** POST /Templates/upload — multi-format file upload */
    @PostMapping("/upload")
    public ResponseEntity<EmailTemplate> uploadTemplate(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "templateName", required = false) String templateName,
            @RequestParam(value = "category", required = false, defaultValue = "ERP Templates") String category,
            @RequestParam(value = "module", required = false, defaultValue = "Enterprise Sales") String module,
            @RequestParam(value = "compatibleEntity", required = false, defaultValue = "Lead") String compatibleEntity,
            @RequestParam(value = "format", required = false) String format,
            @RequestParam(value = "version", required = false, defaultValue = "1.0") String version,
            @RequestParam(value = "status", required = false, defaultValue = "ACTIVE") String status,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "tags", required = false) String tags
    ) throws IOException {
        String originalFilename = file.getOriginalFilename();
        if (templateName == null || templateName.isBlank()) {
            templateName = originalFilename != null ? originalFilename.replaceAll("\\.[^.]+$", "") : "Uploaded Template";
        }

        String fileExt = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            fileExt = originalFilename.substring(originalFilename.lastIndexOf(".") + 1).toUpperCase();
        }
        if (format == null || format.isBlank()) {
            format = fileExt.isBlank() ? "HTML" : fileExt;
        }

        EmailTemplate tmpl = new EmailTemplate();
        tmpl.setTemplateName(templateName);
        tmpl.setCategory(category);
        tmpl.setTemplateType("ERP_REPORT");
        tmpl.setModule(module);
        tmpl.setCompatibleEntity(compatibleEntity);
        tmpl.setFormat(format);
        tmpl.setVersion(version);
        tmpl.setStatus(status);
        tmpl.setDescription(description != null ? description : "Uploaded " + format + " template: " + originalFilename);
        tmpl.setTags(tags != null ? tags : "erp, upload, " + format.toLowerCase());
        tmpl.setFileName(originalFilename);
        
        long sizeKb = file.getSize() / 1024;
        tmpl.setFileSize(sizeKb > 0 ? sizeKb + " KB" : file.getSize() + " B");

        // Save physical file to src/main/resources/uploads/templates/
        byte[] bytes = file.getBytes();
        String templatesDir = fileUploadProperties.getTemplatesPath();
        String sanitizedName = System.currentTimeMillis() + "_" + (originalFilename != null ? originalFilename.replaceAll("[^a-zA-Z0-9._-]", "_") : "template." + format.toLowerCase());
        File targetFile = new File(templatesDir, sanitizedName);
        try (FileOutputStream fos = new FileOutputStream(targetFile)) {
            fos.write(bytes);
        }
        tmpl.setFilePath("/uploads/" + FileUploadProperties.TEMPLATES + "/" + sanitizedName);

        // If it is text/html/csv, read as string body; otherwise store base64 in attachments
        if ("HTML".equalsIgnoreCase(format) || "HTM".equalsIgnoreCase(format) || "CSV".equalsIgnoreCase(format) || (originalFilename != null && originalFilename.endsWith(".txt"))) {
            tmpl.setBody(new String(bytes, StandardCharsets.UTF_8));
        } else {
            String b64 = Base64.getEncoder().encodeToString(bytes);
            tmpl.setAttachments("data:application/octet-stream;base64," + b64);
            tmpl.setBody("<!-- Binary Template File: " + originalFilename + " (" + format + ") -->");
        }

        EmailTemplate saved = service.create(tmpl);
        return ResponseEntity.ok(saved);
    }

    /** POST /Templates/seed-lead-erp */
    @PostMapping("/seed-lead-erp")
    public ResponseEntity<EmailTemplate> seedLeadErp() {
        return ResponseEntity.ok(service.seedDefaultLeadErpReport());
    }

    /** PUT /Templates/{id}  — update template */
    @PutMapping("/{id}")
    public EmailTemplate update(@PathVariable Long id, @RequestBody EmailTemplate template) {
        return service.update(id, template);
    }

    /** PATCH /Templates/{id}/favorite  — toggle favorite */
    @PatchMapping("/{id}/favorite")
    public EmailTemplate toggleFavorite(@PathVariable Long id) {
        return service.toggleFavorite(id);
    }

    /** POST /Templates/{id}/use  — record usage (increment send count + last used) */
    @PostMapping("/{id}/use")
    public ResponseEntity<Map<String, String>> recordUsage(@PathVariable Long id) {
        service.recordUsage(id);
        Map<String, String> resp = new HashMap<>();
        resp.put("message", "Usage recorded");
        return ResponseEntity.ok(resp);
    }

    /** DELETE /Templates/{id} */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        service.delete(id);
        Map<String, String> resp = new HashMap<>();
        resp.put("message", "Template deleted");
        return ResponseEntity.ok(resp);
    }
}
