package com.codewithhimanshu.demo.Controllers;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.demo.Entity.Documents;
import com.codewithhimanshu.demo.Services.DocumentsService;

import javax.mail.internet.MimeMessage;

@RequestMapping(value = "/Documents")
@CrossOrigin(origins = { "http://localhost:3000", "http://localhost:2003", "http://127.0.0.1:2003",
		"http://157.66.191.31:30178" }, allowCredentials = "true")
@RestController
public class DocumentsController {

	@Autowired
	private DocumentsService Service;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	@Autowired(required = false)
	private JavaMailSender mailSender;

	@GetMapping("")
	public List<Documents> getAll() {
		return Service.getAll();
	}

	@GetMapping("/{id}")
	public Documents getById(@PathVariable Integer id) {
		return Service.getById(id);
	}

	@PostMapping(value = "", consumes = { "multipart/form-data", "application/json" })
	public Documents save(@RequestParam(value = "name", required = false) String name,
			@RequestParam(value = "author", required = false) String author,
			@RequestParam(value = "folder", required = false) String folder,
			@RequestParam(value = "time_created", required = false) String time_created,
			@RequestParam(value = "description", required = false) String description,
			@RequestParam(value = "tags", required = false) String tags,
			@RequestParam(value = "file", required = false) MultipartFile file) throws IOException {

		Documents doc = new Documents();
		doc.setName(name);
		doc.setAuthor(author);
		doc.setFolder(folder);
		doc.setTime_created(time_created);
		doc.setDescription(description);
		doc.setTags(tags);
		doc.setUpload_date(LocalDate.now().toString());

		if (file != null && !file.isEmpty()) {
			String uploadDir = fileUploadProperties.getDocumentsPath();
			new java.io.File(uploadDir).mkdirs();
			String savedName = System.currentTimeMillis() + "_"
					+ file.getOriginalFilename().replaceAll("[^a-zA-Z0-9._-]", "_");
			Files.write(Paths.get(uploadDir, savedName), file.getBytes());
			doc.setFile_name(savedName);
			doc.setFile_original_name(file.getOriginalFilename());
			doc.setFile_size(formatSize(file.getSize()));
			doc.setFile_type(file.getContentType());
		}
		return Service.save(doc);
	}

	@PutMapping(value = "/{id}", consumes = { "multipart/form-data", "application/json" })
	public Documents update(@PathVariable Integer id, @RequestParam(value = "name", required = false) String name,
			@RequestParam(value = "author", required = false) String author,
			@RequestParam(value = "folder", required = false) String folder,
			@RequestParam(value = "time_created", required = false) String time_created,
			@RequestParam(value = "description", required = false) String description,
			@RequestParam(value = "tags", required = false) String tags,
			@RequestParam(value = "file", required = false) MultipartFile file) throws IOException {

		Documents doc = Service.getById(id);
		if (doc == null)
			return null;
		if (name != null)
			doc.setName(name);
		if (author != null)
			doc.setAuthor(author);
		if (folder != null)
			doc.setFolder(folder);
		if (time_created != null)
			doc.setTime_created(time_created);
		if (description != null)
			doc.setDescription(description);
		if (tags != null)
			doc.setTags(tags);

		if (file != null && !file.isEmpty()) {
			String uploadDir = fileUploadProperties.getDocumentsPath();
			new java.io.File(uploadDir).mkdirs();
			String savedName = System.currentTimeMillis() + "_"
					+ file.getOriginalFilename().replaceAll("[^a-zA-Z0-9._-]", "_");
			Files.write(Paths.get(uploadDir, savedName), file.getBytes());
			doc.setFile_name(savedName);
			doc.setFile_original_name(file.getOriginalFilename());
			doc.setFile_size(formatSize(file.getSize()));
			doc.setFile_type(file.getContentType());
		}
		return Service.save(doc);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
		Service.delete(id);
		Map<String, String> r = new HashMap<>();
		r.put("message", "Deleted");
		return ResponseEntity.ok(r);
	}

	@GetMapping("/download/{fileName:.+}")
	public ResponseEntity<Resource> download(@PathVariable String fileName) throws IOException {
		String decoded = URLDecoder.decode(fileName, StandardCharsets.UTF_8);
		Path path = Paths.get(fileUploadProperties.getDocumentsPath(), decoded);
		if (!Files.exists(path))
			return ResponseEntity.notFound().build();
		Resource res = new UrlResource(path.toUri());
		String ct = Files.probeContentType(path);
		if (ct == null)
			ct = "application/octet-stream";
		return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + decoded + "\"")
				.contentType(MediaType.parseMediaType(ct)).body(res);
	}

	@PostMapping("/{id}/share-email")
	public ResponseEntity<Map<String, String>> shareEmail(@PathVariable Integer id,
			@RequestBody Map<String, Object> req) {

		Map<String, String> resp = new HashMap<>();

		if (mailSender == null) {

			resp.put("message",
					"Email sharing not configured on server. Configure spring.mail in application.properties.");
			resp.put("status", "not_configured");
			return ResponseEntity.ok(resp);
		}

		try {
			Documents doc = Service.getById(id);
			String to = (String) req.getOrDefault("to", "");
			String cc = (String) req.getOrDefault("cc", "");
			String subject = (String) req.getOrDefault("subject",
					"Document Shared: " + (doc != null ? doc.getName() : ""));
			String body = (String) req.getOrDefault("body", "Please find the document attached.");

			MimeMessage msg = mailSender.createMimeMessage();
			MimeMessageHelper helper = new MimeMessageHelper(msg, true);
			helper.setTo(to.split(","));
			if (cc != null && !cc.isBlank())
				helper.setCc(cc.split(","));
			helper.setSubject(subject);
			helper.setText(body, false);

			if (doc != null && doc.getFile_name() != null) {
				Path filePath = Paths.get(fileUploadProperties.getDocumentsPath(), doc.getFile_name());
				if (Files.exists(filePath))
					helper.addAttachment(
							doc.getFile_original_name() != null ? doc.getFile_original_name() : doc.getFile_name(),
							filePath.toFile());
			}

			@SuppressWarnings("unchecked")
			List<Integer> extraIds = (List<Integer>) req.get("attachDocumentIds");
			if (extraIds != null) {
				for (Integer eid : extraIds) {
					if (eid.equals(id))
						continue;
					Documents extra = Service.getById(eid);
					if (extra != null && extra.getFile_name() != null) {
						Path fp = Paths.get(fileUploadProperties.getDocumentsPath(), extra.getFile_name());
						if (Files.exists(fp))
							helper.addAttachment(extra.getFile_original_name() != null ? extra.getFile_original_name()
									: extra.getFile_name(), fp.toFile());
					}
				}
			}

			mailSender.send(msg);
			resp.put("message", "Email sent successfully");
			resp.put("status", "sent");
			return ResponseEntity.ok(resp);

		} catch (Exception e) {
			resp.put("message", "Email send failed: " + e.getMessage());
			resp.put("status", "error");
			return ResponseEntity.status(500).body(resp);
		}
	}

	@PostMapping("/{id}/public-url")
	public ResponseEntity<Map<String, Object>> generatePublicUrl(@PathVariable Integer id,
			@RequestBody Map<String, Object> req) {

		Documents doc = Service.getById(id);
		if (doc == null)
			return ResponseEntity.notFound().build();

		String token = UUID.randomUUID().toString().replace("-", "").substring(0, 16);
		String viewMode = (String) req.getOrDefault("viewMode", "View & Download");
		boolean urlEnabled = Boolean.TRUE.equals(req.get("allowPublicUrl"));

		doc.setPublicToken(token);
		doc.setPublicUrlViewMode(viewMode);
		doc.setPublicUrlEnabled(urlEnabled);
		Service.save(doc);

		String baseUrl = "http://localhost:8080";
		String publicUrl = baseUrl + "/Documents/public/" + token;

		Map<String, Object> resp = new HashMap<>();
		resp.put("token", token);
		resp.put("publicUrl", publicUrl);
		resp.put("viewMode", viewMode);
		resp.put("documentName", doc.getName());
		return ResponseEntity.ok(resp);
	}

	@GetMapping("/public/{token}")
	public ResponseEntity<?> servePublic(@PathVariable String token) throws IOException {
		Documents doc = Service.getByPublicToken(token);
		if (doc == null || !Boolean.TRUE.equals(doc.getPublicUrlEnabled()))
			return ResponseEntity.status(403).body(Map.of("error", "Link not found or expired"));

		if ("View Only".equals(doc.getPublicUrlViewMode())) {

			Map<String, Object> info = new HashMap<>();
			info.put("name", doc.getName());
			info.put("type", doc.getFile_type());
			info.put("size", doc.getFile_size());
			return ResponseEntity.ok(info);
		}

		// Download
		Path path = Paths.get(fileUploadProperties.getDocumentsPath(), doc.getFile_name());
		if (!Files.exists(path))
			return ResponseEntity.notFound().build();
		Resource res = new UrlResource(path.toUri());
		String ct = Files.probeContentType(path);
		if (ct == null)
			ct = "application/octet-stream";
		return ResponseEntity.ok()
				.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getFile_original_name() + "\"")
				.contentType(MediaType.parseMediaType(ct)).body(res);
	}

	private String formatSize(long bytes) {
		if (bytes < 1024)
			return bytes + " B";
		if (bytes < 1024 * 1024)
			return String.format("%.1f KB", bytes / 1024.0);
		return String.format("%.1f MB", bytes / (1024.0 * 1024));
	}
}