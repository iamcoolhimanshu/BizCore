package com.codewithhimanshu.pos.controller;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.partner.entity.StoreMaster;
import com.codewithhimanshu.partner.repository.StoreMasterRepository;
import com.codewithhimanshu.pos.entity.PosAppConfig;
import com.codewithhimanshu.pos.entity.PosAppRelease;
import com.codewithhimanshu.pos.service.PosAppBuildService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;

@RestController
@RequestMapping("/pos/app-master")
@CrossOrigin("*")
public class PosAppMasterController {

	@Autowired
	private PosAppBuildService appService;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	@Autowired(required = false)
	private StoreMasterRepository storeMasterRepository;

	@GetMapping("")
	public List<PosAppConfig> getAll() {
		return appService.getAllConfigs();
	}

	@GetMapping("/{id}")
	public ResponseEntity<PosAppConfig> getById(@PathVariable Long id) {
		PosAppConfig cfg = appService.getConfigById(id);
		if (cfg == null) return ResponseEntity.notFound().build();
		return ResponseEntity.ok(cfg);
	}

	@PostMapping("")
	public ResponseEntity<PosAppConfig> saveOrUpdate(@RequestBody PosAppConfig config) {
		return ResponseEntity.ok(appService.saveOrUpdateConfig(config));
	}

	@PostMapping("/upload-logo")
	public ResponseEntity<Map<String, Object>> uploadLogo(@RequestParam("file") MultipartFile file) {
		Map<String, Object> res = new HashMap<>();
		if (file == null || file.isEmpty()) {
			res.put("error", "No file uploaded");
			return ResponseEntity.badRequest().body(res);
		}

		try {
			String originalName = file.getOriginalFilename();
			String ext = "";
			if (originalName != null && originalName.contains(".")) {
				ext = originalName.substring(originalName.lastIndexOf(".")).toLowerCase();
			}
			if (!Arrays.asList(".png", ".jpg", ".jpeg", ".webp").contains(ext)) {
				ext = ".png";
			}

			String filename = "pos_brand_" + UUID.randomUUID().toString().substring(0, 8) + ext;
			String uploadDir = fileUploadProperties.getUploadRoot() + "/app-branding";
			File dir = new File(uploadDir);
			if (!dir.exists()) dir.mkdirs();

			File targetFile = new File(dir, filename);
			file.transferTo(targetFile);

			String relativeUrl = "/uploads/app-branding/" + filename;
			Map<String, String> palette = appService.extractPaletteFromLogo(relativeUrl);

			res.put("url", relativeUrl);
			res.put("filename", filename);
			res.put("palette", palette);
			return ResponseEntity.ok(res);
		} catch (Exception e) {
			res.put("error", "Failed to upload logo: " + e.getMessage());
			return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR).body(res);
		}
	}

	@PostMapping("/extract-palette")
	public ResponseEntity<Map<String, String>> extractPalette(@RequestBody Map<String, String> body) {
		String logoUrl = body.get("logoUrl");
		return ResponseEntity.ok(appService.extractPaletteFromLogo(logoUrl));
	}

	@PostMapping("/{id}/build")
	public ResponseEntity<Map<String, Object>> buildApk(@PathVariable Long id) {
		return ResponseEntity.ok(appService.triggerApkBuild(id));
	}

	@GetMapping("/releases")
	public List<PosAppRelease> getReleases() {
		return appService.getAllReleases();
	}

	@GetMapping("/base-apk-info")
	public ResponseEntity<Map<String, Object>> getBaseApkInfo() {
		return ResponseEntity.ok(appService.getBaseApkInfo());
	}

	@GetMapping("/shops")
	public List<Map<String, Object>> getShops() {
		List<Map<String, Object>> list = new ArrayList<>();
		if (storeMasterRepository != null) {
			try {
				List<StoreMaster> stores = storeMasterRepository.findAll();
				for (StoreMaster s : stores) {
					Map<String, Object> map = new HashMap<>();
					map.put("id", s.getId());
					map.put("name", s.getStoreName() != null ? s.getStoreName() : "Store #" + s.getId());
					map.put("code", s.getStoreCode() != null ? s.getStoreCode() : "STORE-" + s.getId());
					map.put("city", s.getCity());
					map.put("address", s.getAddress());
					list.add(map);
				}
			} catch (Exception ignored) {}
		}
		if (list.isEmpty()) {
			Map<String, Object> def = new HashMap<>();
			def.put("id", 1L);
			def.put("name", "Central Store Outlet");
			def.put("code", "STORE-01");
			def.put("city", "Mumbai");
			list.add(def);
		}
		return list;
	}

	@PostMapping("/shops")
	public ResponseEntity<?> createShop(@RequestBody Map<String, Object> body) {
		try {
			StoreMaster s = new StoreMaster();
			String name = (String) body.get("name");
			if (name == null || name.isBlank()) {
				name = (String) body.get("storeName");
			}
			if (name == null || name.isBlank()) {
				name = "New Outlet";
			}
			s.setStoreName(name);
			String code = (String) body.get("code");
			if (code == null || code.isBlank()) {
				code = "STORE-" + (System.currentTimeMillis() % 10000);
			}
			s.setStoreCode(code);
			s.setStoreId(code);
			s.setCity((String) body.get("city"));
			s.setAddress((String) body.get("address"));
			s.setStatus("ACTIVE");
			StoreMaster saved = storeMasterRepository.save(s);
			Map<String, Object> map = new HashMap<>();
			map.put("id", saved.getId());
			map.put("name", saved.getStoreName());
			map.put("code", saved.getStoreCode());
			map.put("city", saved.getCity());
			map.put("address", saved.getAddress());
			return ResponseEntity.ok(map);
		} catch (Exception e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	@GetMapping("/public/download/base")
	public ResponseEntity<Resource> downloadBaseApk() {
		try {
			Path baseApk = appService.getBaseApkPath();
			if (baseApk != null && Files.exists(baseApk) && Files.size(baseApk) > 1024 * 1024) {
				Resource resource = new UrlResource(baseApk.toUri());
				return ResponseEntity.ok()
						.contentType(MediaType.parseMediaType("application/vnd.android.package-archive"))
						.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + PosAppBuildService.BASE_APK_FILENAME + "\"")
						.contentLength(Files.size(baseApk))
						.body(resource);
			}
			return ResponseEntity.notFound().build();
		} catch (Exception e) {
			return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR).build();
		}
	}

	@GetMapping("/public/download/{tokenOrId}")
	public ResponseEntity<Resource> downloadReleaseApk(@PathVariable String tokenOrId) {
		try {
			if ("base".equalsIgnoreCase(tokenOrId) || "base-apk".equalsIgnoreCase(tokenOrId)) {
				return downloadBaseApk();
			}

			PosAppRelease rel = appService.getReleaseByTokenOrId(tokenOrId);
			if (rel == null) {
				return ResponseEntity.notFound().build();
			}

			String uploadRoot = fileUploadProperties.getUploadRoot();
			String apkRelPath = rel.getApkUrl();
			if (apkRelPath == null || apkRelPath.trim().isEmpty()) {
				return ResponseEntity.notFound().build();
			}

			Path targetApk = Paths.get(uploadRoot + apkRelPath.replaceFirst("^/uploads", ""));
			if (!Files.exists(targetApk)) {
				targetApk = appService.getBaseApkPath();
			}

			if (targetApk != null && Files.exists(targetApk) && Files.size(targetApk) > 1024 * 1024) {
				String appName = (rel.getAppName() != null && !rel.getAppName().trim().isEmpty())
						? rel.getAppName().trim().replaceAll("[^a-zA-Z0-9_-]", "_")
						: "SurePOS";
				String versionName = (rel.getVersionName() != null && !rel.getVersionName().trim().isEmpty())
						? rel.getVersionName().trim()
						: "1.0.0";
				String downloadFileName = appName + "_v" + versionName + ".apk";

				Resource resource = new UrlResource(targetApk.toUri());
				return ResponseEntity.ok()
						.contentType(MediaType.parseMediaType("application/vnd.android.package-archive"))
						.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + downloadFileName + "\"")
						.contentLength(Files.size(targetApk))
						.body(resource);
			}

			return ResponseEntity.notFound().build();
		} catch (Exception e) {
			return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR).build();
		}
	}
}
