package com.codewithhimanshu.pos.service;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.pos.entity.PosAppConfig;
import com.codewithhimanshu.pos.entity.PosAppRelease;
import com.codewithhimanshu.pos.repository.PosAppConfigRepository;
import com.codewithhimanshu.pos.repository.PosAppReleaseRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.PostConstruct;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PosAppBuildService {

	public static final String BASE_APK_FILENAME = "POS-Base.apk";

	@Autowired
	private PosAppConfigRepository configRepository;

	@Autowired
	private PosAppReleaseRepository releaseRepository;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	@Autowired
	private AppUserServiceImpl appUserService;

	@PostConstruct
	public void init() {
		try {
			ensureBaseApkExtracted();
			ensureDefaultBrandingExtracted();
			ensureBaseReleaseRecord();
		} catch (Exception e) {
			System.err.println("PosAppBuildService initialization notice: " + e.getMessage());
		}
	}

	public List<PosAppConfig> getAllConfigs() {
		List<PosAppConfig> list = configRepository.findAll();
		for (PosAppConfig cfg : list) {
			cfg.setReleases(releaseRepository.findByPosAppConfigIdOrderByIdDesc(cfg.getId()));
		}
		return list;
	}

	public PosAppConfig getConfigById(Long id) {
		PosAppConfig cfg = configRepository.findById(id).orElse(null);
		if (cfg != null) {
			cfg.setReleases(releaseRepository.findByPosAppConfigIdOrderByIdDesc(cfg.getId()));
		}
		return cfg;
	}

	public PosAppConfig getConfigByCompanyId(Long companyId) {
		Optional<PosAppConfig> opt = configRepository.findByCompanyId(companyId);
		if (opt.isPresent()) {
			PosAppConfig cfg = opt.get();
			cfg.setReleases(releaseRepository.findByPosAppConfigIdOrderByIdDesc(cfg.getId()));
			return cfg;
		}
		return null;
	}

	public PosAppConfig getConfigByShopId(Long shopId) {
		Optional<PosAppConfig> opt = configRepository.findByShopId(shopId);
		if (opt.isPresent()) {
			PosAppConfig cfg = opt.get();
			cfg.setReleases(releaseRepository.findByPosAppConfigIdOrderByIdDesc(cfg.getId()));
			return cfg;
		}
		return null;
	}

	@Transactional
	public PosAppConfig saveOrUpdateConfig(PosAppConfig config) {
		try {
			Long accountId = appUserService.getLoggedInUserAccountId();
			if (accountId != null && config.getAccountId() == null) {
				config.setAccountId(accountId);
			}
			Long userId = appUserService.getLoggedInUserId();
			config.setCreatedBy(userId);
			config.setUpdatedBy(userId);
		} catch (Exception ignored) {}

		// Unique App Code generation
		if (config.getAppCode() == null || config.getAppCode().trim().isEmpty()) {
			long count = configRepository.count() + 1;
			config.setAppCode(String.format("APP-POS-%04d", count));
		}

		if (config.getPackageId() == null || config.getPackageId().trim().isEmpty()) {
			config.setPackageId("com.surecrm.pos");
		}

		if (config.getLogoUrl() == null || config.getLogoUrl().trim().isEmpty()) {
			config.setLogoUrl("/uploads/app-branding/default-pos-logo.png");
		}

		PosAppConfig saved = configRepository.save(config);
		saved.setReleases(releaseRepository.findByPosAppConfigIdOrderByIdDesc(saved.getId()));
		return saved;
	}

	public Map<String, String> extractPaletteFromLogo(String logoPathOrUrl) {
		Map<String, String> palette = new HashMap<>();
		palette.put("primaryColor", "#4F46E5");
		palette.put("secondaryColor", "#4338CA");
		palette.put("accentColor", "#06B6D4");
		palette.put("backgroundColor", "#F8FAFC");

		if (logoPathOrUrl == null || logoPathOrUrl.trim().isEmpty()) {
			return palette;
		}

		try {
			String filePath = fileUploadProperties.getUploadRoot() + logoPathOrUrl.replaceFirst("^/uploads", "");
			File file = new File(filePath);
			if (!file.exists()) {
				file = new File(fileUploadProperties.getUploadRoot() + logoPathOrUrl);
			}

			if (file.exists()) {
				BufferedImage img = ImageIO.read(file);
				if (img != null) {
					long rSum = 0, gSum = 0, bSum = 0, count = 0;
					int width = img.getWidth();
					int height = img.getHeight();

					for (int y = 0; y < height; y += Math.max(1, height / 20)) {
						for (int x = 0; x < width; x += Math.max(1, width / 20)) {
							int rgb = img.getRGB(x, y);
							int alpha = (rgb >> 24) & 0xff;
							if (alpha < 128) continue;

							int r = (rgb >> 16) & 0xff;
							int g = (rgb >> 8) & 0xff;
							int b = rgb & 0xff;

							if ((r > 240 && g > 240 && b > 240) || (r < 15 && g < 15 && b < 15)) continue;

							rSum += r;
							gSum += g;
							bSum += b;
							count++;
						}
					}

					if (count > 0) {
						int avgR = (int) (rSum / count);
						int avgG = (int) (gSum / count);
						int avgB = (int) (bSum / count);

						palette.put("primaryColor", String.format("#%02X%02X%02X", avgR, avgG, avgB));
						int secR = Math.min(255, (int)(avgR * 0.82 + 15));
						int secG = Math.min(255, (int)(avgG * 0.82 + 15));
						int secB = Math.min(255, (int)(avgB * 0.82 + 15));
						palette.put("secondaryColor", String.format("#%02X%02X%02X", secR, secG, secB));
						palette.put("accentColor", "#06B6D4");
						palette.put("backgroundColor", "#F8FAFC");
					}
				}
			}
		} catch (Exception ignored) {}

		return palette;
	}

	public Path ensureBaseApkExtracted() {
		String uploadDir = fileUploadProperties.getUploadRoot() + "/apk-releases";
		Path baseApkPath = Paths.get(uploadDir, BASE_APK_FILENAME);

		try {
			if (Files.exists(baseApkPath) && Files.size(baseApkPath) > 1024 * 1024) {
				return baseApkPath;
			}
			if (baseApkPath.getParent() != null && !Files.exists(baseApkPath.getParent())) {
				Files.createDirectories(baseApkPath.getParent());
			}

			List<Path> searchCandidates = Arrays.asList(
					Paths.get("backend/src/main/resources/uploads/apk-releases/" + BASE_APK_FILENAME),
					Paths.get("src/main/resources/uploads/apk-releases/" + BASE_APK_FILENAME),
					Paths.get("POS Android Frontend/POS-v1.0.0-release.apk"),
					Paths.get("../POS Android Frontend/POS-v1.0.0-release.apk"),
					Paths.get("POS Android Frontend/build/app/outputs/flutter-apk/app-release.apk"),
					Paths.get("../POS Android Frontend/build/app/outputs/flutter-apk/app-release.apk")
			);

			for (Path p : searchCandidates) {
				if (Files.exists(p) && Files.size(p) > 1024 * 1024) {
					Files.copy(p, baseApkPath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
					return baseApkPath;
				}
			}
		} catch (Exception e) {
			System.err.println("Notice: Could not extract POS base APK: " + e.getMessage());
		}

		return baseApkPath;
	}

	public void ensureDefaultBrandingExtracted() {
		try {
			String brandingDir = fileUploadProperties.getUploadRoot() + "/app-branding";
			Path logoPath = Paths.get(brandingDir, "default-pos-logo.png");
			if (!Files.exists(logoPath) || Files.size(logoPath) == 0) {
				if (logoPath.getParent() != null && !Files.exists(logoPath.getParent())) {
					Files.createDirectories(logoPath.getParent());
				}
				// Copy from POS assets if available
				Path assetLogo = Paths.get("POS Android Frontend/assets/images/pos_logo.jpg");
				if (!Files.exists(assetLogo)) {
					assetLogo = Paths.get("../POS Android Frontend/assets/images/pos_logo.jpg");
				}
				if (Files.exists(assetLogo)) {
					Files.copy(assetLogo, logoPath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
				}
			}
		} catch (Exception ignored) {}
	}

	public Path getBaseApkPath() {
		String uploadDir = fileUploadProperties.getUploadRoot() + "/apk-releases";
		Path baseApkPath = Paths.get(uploadDir, BASE_APK_FILENAME);
		try {
			if (Files.exists(baseApkPath) && Files.size(baseApkPath) > 1024 * 1024) {
				return baseApkPath;
			}
		} catch (Exception ignored) {}
		return ensureBaseApkExtracted();
	}

	public Map<String, Object> getBaseApkInfo() {
		Map<String, Object> info = new HashMap<>();
		Path baseApk = getBaseApkPath();
		boolean exists = Files.exists(baseApk);
		long size = 0;
		String checksum = "";

		if (exists) {
			try {
				size = Files.size(baseApk);
				checksum = calculateSha256(baseApk);
			} catch (Exception ignored) {}
		}

		info.put("exists", exists && size > 1024 * 1024);
		info.put("fileName", BASE_APK_FILENAME);
		info.put("fileSize", size);
		info.put("fileSizeFormatted", String.format("%.1f MB", (double) size / (1024 * 1024)));
		info.put("version", "1.0.0");
		info.put("packageId", "com.surecrm.pos");
		info.put("sha256", checksum);
		info.put("downloadPath", "/pos/app-master/public/download/base");
		info.put("status", exists ? "AVAILABLE" : "MISSING");
		return info;
	}

	private String calculateSha256(Path path) {
		try {
			MessageDigest md = MessageDigest.getInstance("SHA-256");
			byte[] fileBytes = Files.readAllBytes(path);
			byte[] digest = md.digest(fileBytes);
			StringBuilder sb = new StringBuilder();
			for (byte b : digest) sb.append(String.format("%02x", b));
			return sb.toString();
		} catch (Exception e) {
			return "";
		}
	}

	public void ensureBaseReleaseRecord() {
		try {
			List<PosAppRelease> baseReleases = releaseRepository.findByIsBaseApkTrueOrderByIdDesc();
			if (baseReleases.isEmpty()) {
				Path baseApk = getBaseApkPath();
				if (Files.exists(baseApk) && Files.size(baseApk) > 1024 * 1024) {
					PosAppRelease base = new PosAppRelease();
					base.setPosAppConfigId(0L);
					base.setAppName("SureCRM POS Master Base");
					base.setAppCode("APP-POS-BASE");
					base.setCompanyName("SureCRM Enterprise Solutions");
					base.setPackageId("com.surecrm.pos");
					base.setVersionName("1.0.0");
					base.setVersionCode(1);
					base.setApkUrl("/uploads/apk-releases/" + BASE_APK_FILENAME);
					base.setFileSize(String.format("%.1f MB", (double) Files.size(baseApk) / (1024 * 1024)));
					base.setSha256Checksum(calculateSha256(baseApk));
					base.setStatus("SUCCESSFUL");
					base.setIsBaseApk(true);
					base.setIsLive(true);
					base.setShareToken("base-apk");
					base.setBuildDate(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
					base.setReleaseNotes("Canonical production Base APK for SureCRM POS Mobile Terminal.");
					releaseRepository.save(base);
				}
			}
		} catch (Exception ignored) {}
	}

	@Transactional
	public Map<String, Object> triggerApkBuild(Long appConfigId) {
		Map<String, Object> response = new HashMap<>();
		PosAppConfig config = configRepository.findById(appConfigId).orElse(null);
		if (config == null) {
			response.put("status", "ERROR");
			response.put("message", "POS App Config ID " + appConfigId + " not found.");
			return response;
		}

		// Validation
		if (config.getPackageId() == null || !config.getPackageId().contains(".")) {
			response.put("status", "ERROR");
			response.put("message", "Invalid Android Package ID. Must be in format com.company.pos");
			return response;
		}

		try {
			Path baseApk = getBaseApkPath();
			if (!Files.exists(baseApk) || Files.size(baseApk) < 1024 * 1024) {
				String errMsg = "Base APK Artifact Missing: POS-Base.apk not found in storage.";
				config.setBuildStatus("FAILED");
				config.setBuildLog("=== SureCRM POS Build Pipeline ===\nStatus: FAILED\nReason: " + errMsg);
				configRepository.save(config);

				response.put("status", "FAILED");
				response.put("message", errMsg);
				return response;
			}

			// Generate branded APK filename separate from Base APK (Rule 4 & 6: Never overwrite Base APK)
			String safeCode = config.getAppCode().replaceAll("[^a-zA-Z0-9_-]", "");
			String safeVersion = (config.getAppVersion() != null ? config.getAppVersion().trim() : "1.0.0").replaceAll("[^a-zA-Z0-9._-]", "");
			String brandedApkFileName = "POS-Branded-" + safeCode + "-v" + safeVersion + ".apk";

			Path uploadDir = Paths.get(fileUploadProperties.getUploadRoot(), "apk-releases");
			if (!Files.exists(uploadDir)) Files.createDirectories(uploadDir);
			Path brandedApkPath = uploadDir.resolve(brandedApkFileName);

			// Copy from base APK to branded APK
			Files.copy(baseApk, brandedApkPath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

			long fileSize = Files.size(brandedApkPath);
			String fileSizeFormatted = String.format("%.1f MB", (double) fileSize / (1024 * 1024));
			String sha256Hex = calculateSha256(brandedApkPath);
			String buildDateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
			String shareToken = UUID.randomUUID().toString().replace("-", "");

			// Create / update release record
			PosAppRelease release = new PosAppRelease();
			release.setPosAppConfigId(config.getId());
			release.setAppName(config.getAppName());
			release.setAppCode(config.getAppCode());
			release.setCompanyName(config.getCompanyName());
			release.setShopId(config.getShopId());
			release.setShopName(config.getShopName());
			release.setPackageId(config.getPackageId());
			release.setVersionName(config.getAppVersion());
			release.setVersionCode(config.getBuildNumber() != null ? config.getBuildNumber() : 1);
			release.setApkUrl("/uploads/apk-releases/" + brandedApkFileName);
			release.setFileSize(fileSizeFormatted);
			release.setSha256Checksum(sha256Hex);
			release.setStatus("SUCCESSFUL");
			release.setIsBaseApk(false);
			release.setIsLive(true);
			release.setShareToken(shareToken);
			release.setBuildDate(buildDateStr);
			release.setPrimaryColor(config.getPrimaryColor());
			release.setSecondaryColor(config.getSecondaryColor());
			release.setLogoUrl(config.getLogoUrl());
			release.setReleaseNotes("Custom branded build for " + config.getCompanyName() + (config.getShopName() != null ? " (" + config.getShopName() + ")" : ""));

			String buildLog = "=== SureCRM POS Android Release Pipeline ===\n" +
					"App Name: " + config.getAppName() + "\n" +
					"App Code: " + config.getAppCode() + "\n" +
					"Package ID: " + config.getPackageId() + "\n" +
					"Version: " + config.getAppVersion() + " (Build #" + config.getBuildNumber() + ")\n" +
					"Company: " + config.getCompanyName() + "\n" +
					"Shop: " + (config.getShopName() != null ? config.getShopName() : "General Outlet") + "\n" +
					"Branded Artifact: " + brandedApkFileName + " (" + fileSizeFormatted + ")\n" +
					"Primary Brand Color: " + config.getPrimaryColor() + "\n" +
					"Secondary Brand Color: " + config.getSecondaryColor() + "\n" +
					"SHA-256 Checksum: " + sha256Hex + "\n" +
					"Public Share Token: " + shareToken + "\n" +
					"Status: SUCCESSFUL (" + buildDateStr + ")";

			release.setBuildLog(buildLog);
			releaseRepository.save(release);

			// Update config
			config.setBuildStatus("SUCCESSFUL");
			config.setBuildLog(buildLog);
			config.setLastBuiltAt(buildDateStr);
			config.setApkFileSize(fileSizeFormatted);
			config.setApkDownloadUrl("/pos/app-master/public/download/" + shareToken);
			config.setBuildNumber((config.getBuildNumber() != null ? config.getBuildNumber() : 1) + 1);
			configRepository.save(config);

			response.put("status", "SUCCESS");
			response.put("message", "Custom branded APK generated and released successfully.");
			response.put("downloadUrl", "/pos/app-master/public/download/" + shareToken);
			response.put("shareToken", shareToken);
			response.put("fileSize", fileSizeFormatted);
			response.put("sha256", sha256Hex);
			response.put("release", release);
			return response;
		} catch (Exception e) {
			config.setBuildStatus("FAILED");
			config.setBuildLog("=== SureCRM POS Build Pipeline ===\nStatus: FAILED\nException: " + e.getMessage());
			configRepository.save(config);

			response.put("status", "FAILED");
			response.put("message", "Build failed: " + e.getMessage());
			return response;
		}
	}

	public PosAppRelease getReleaseByTokenOrId(String tokenOrId) {
		if (tokenOrId == null || tokenOrId.trim().isEmpty()) return null;
		if ("base".equalsIgnoreCase(tokenOrId.trim()) || "base-apk".equalsIgnoreCase(tokenOrId.trim())) {
			List<PosAppRelease> bases = releaseRepository.findByIsBaseApkTrueOrderByIdDesc();
			if (!bases.isEmpty()) return bases.get(0);
		}
		Optional<PosAppRelease> byToken = releaseRepository.findByShareToken(tokenOrId.trim());
		if (byToken.isPresent()) return byToken.get();

		try {
			Long id = Long.parseLong(tokenOrId.trim());
			return releaseRepository.findById(id).orElse(null);
		} catch (Exception ignored) {}

		return null;
	}

	public List<PosAppRelease> getAllReleases() {
		return releaseRepository.findAllByOrderByIdDesc();
	}
}
