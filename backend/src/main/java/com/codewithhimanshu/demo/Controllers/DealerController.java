package com.codewithhimanshu.demo.Controllers;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.demo.Entity.Dealer;
import com.codewithhimanshu.demo.Services.DealerService;

@RequestMapping(value = "/Dealer")
@CrossOrigin("*")
@RestController
public class DealerController {
	private static final Logger log = LoggerFactory.getLogger(DealerController.class);
	@Autowired
	private DealerService Service;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	@Value("${projectPath}")
	private String projectPath;

	private static final String DEALER_DOCS = "dealer-documents";

	private String getUploadPath() {
		return fileUploadProperties.getPath(DEALER_DOCS);
	}

	@PostMapping("")
	public Dealer Savedata(@RequestBody Dealer data) {
		Dealer save = Service.Savedata(data);
		return save;
	}

	@PutMapping("/{id}")
	public Dealer update(@RequestBody Dealer data, @PathVariable Integer id) {
		Dealer update = Service.update(data, id);
		return update;
	}

	@GetMapping("")
	public List<Dealer> getdetails() {
		List<Dealer> get = Service.getdetails();
		return get;
	}

	@GetMapping("/{id}")
	public Dealer getdetailsbyId(@PathVariable Integer id) {
		Dealer get = Service.getdetailsbyId(id);
		return get;
	}

	@DeleteMapping("/{id}")
	public void delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);
	}

	@PostMapping(value = "/{id}/upload-cp-form", consumes = { "multipart/form-data" })
	public ResponseEntity<?> uploadCpFormCopy(@PathVariable Integer id, @RequestParam("file") MultipartFile file) {
		if (file == null || file.isEmpty()) {
			return ResponseEntity.badRequest().body(Map.of("message", "Uploaded file is empty"));
		}
		try {
			String originalName = file.getOriginalFilename();
			String safeName = originalName != null ? originalName.replaceAll("\\s+", "_").replaceAll("[()\\[\\]]", "_")
					: "file";
			String savedName = "cpform_" + System.currentTimeMillis() + "_" + safeName;

			Path savePath = Paths.get(getUploadPath() + savedName);
			Files.write(savePath, file.getBytes());

			Dealer updated = Service.saveCpFormCopy(id, savedName, originalName);
			return ResponseEntity.ok(updated);
		} catch (IOException e) {
			log.error("CP form upload failed for dealer {}", id, e);
			return ResponseEntity.status(500).body(Map.of("message", "File upload failed"));
		}
	}

	@PostMapping(value = "/{id}/upload-cp-agreement", consumes = { "multipart/form-data" })
	public ResponseEntity<?> uploadCpAgreementCopy(@PathVariable Integer id, @RequestParam("file") MultipartFile file) {
		if (file == null || file.isEmpty()) {
			return ResponseEntity.badRequest().body(Map.of("message", "Uploaded file is empty"));
		}
		try {
			String originalName = file.getOriginalFilename();
			String safeName = originalName != null ? originalName.replaceAll("\\s+", "_").replaceAll("[()\\[\\]]", "_")
					: "file";
			String savedName = "cpagreement_" + System.currentTimeMillis() + "_" + safeName;

			Path savePath = Paths.get(getUploadPath() + savedName);
			Files.write(savePath, file.getBytes());

			Dealer updated = Service.saveCpAgreementCopy(id, savedName, originalName);
			return ResponseEntity.ok(updated);
		} catch (IOException e) {
			log.error("CP agreement upload failed for dealer {}", id, e);
			return ResponseEntity.status(500).body(Map.of("message", "File upload failed"));
		}
	}

	@GetMapping("/download/{fileName:.+}")
	public ResponseEntity<Resource> download(@PathVariable String fileName) {
		try {
			String decodedName = URLDecoder.decode(fileName, StandardCharsets.UTF_8.name());
			Path filePath = Paths.get(getUploadPath() + decodedName);
			Resource resource = new UrlResource(filePath.toUri());

			if (!resource.exists()) {
				return ResponseEntity.notFound().build();
			}

			String contentType = Files.probeContentType(filePath);
			if (contentType == null)
				contentType = "application/octet-stream";

			return ResponseEntity.ok().contentType(MediaType.parseMediaType(contentType))
					.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
					.body(resource);
		} catch (Exception e) {
			log.warn("Dealer file download failed for {}: {}", fileName, e.getMessage());
			return ResponseEntity.status(500).build();
		}
	}
}