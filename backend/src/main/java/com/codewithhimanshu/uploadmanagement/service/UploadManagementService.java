package com.codewithhimanshu.uploadmanagement.service;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.uploadmanagement.entity.UploadManagement;
import com.codewithhimanshu.uploadmanagement.repository.UploadManagementRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class UploadManagementService {

	@Autowired
	private UploadManagementRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss");

	private Long accountId() {
		return appUserService.getLoggedInUserAccountId();
	}

	private String currentUser() {
		try {
			return appUserService.getLoggedInUser().getEmail();
		} catch (Exception e) {
			return "system";
		}
	}

	public List<UploadManagement> getAll() {
		Long acc = accountId();
		return acc == null ? repository.findAllByOrderByUploadedAtDesc()
				: repository.findByAccountIdOrderByUploadedAtDesc(acc);
	}

	public List<UploadManagement> getByModule(String moduleName) {
		Long acc = accountId();
		return acc == null ? repository.findAllByOrderByUploadedAtDesc()
				: repository.findByAccountIdAndModuleNameOrderByUploadedAtDesc(acc, moduleName);
	}

	public UploadManagement getById(Long id) {
		return repository.findById(id).orElseThrow(() -> new RuntimeException("Upload record not found: " + id));
	}

	public UploadManagement uploadFile(String moduleName, MultipartFile file) throws IOException {
		String originalName = file.getOriginalFilename();
		if (originalName == null || originalName.isBlank()) {
			originalName = "upload_" + LocalDateTime.now().format(FMT);
		}

		String lower = originalName.toLowerCase();
		if (!lower.endsWith(".xlsx") && !lower.endsWith(".csv")) {
			throw new IllegalArgumentException("Only .xlsx and .csv files are supported.");
		}

		Path dir = Paths.get(fileUploadProperties.getBulkPath());
		Files.createDirectories(dir);
		String safeName = LocalDateTime.now().format(FMT) + "_" + originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
		Path dest = dir.resolve(safeName);
		Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);

		int totalRows = countRows(dest.toFile());

		UploadManagement rec = new UploadManagement();
		rec.setModuleName(moduleName);
		rec.setFileName(originalName);
		rec.setUploadedBy(currentUser());
		rec.setTotalRecords(totalRows);
		rec.setProcessedRecords(totalRows);
		rec.setSuccessRecords(totalRows);
		rec.setFailedRecords(0);
		rec.setStatus("Completed");
		rec.setFilePath(dest.toString());
		rec.setProcessedFilePath(dest.toString());
		rec.setAccountId(accountId());

		return repository.save(rec);
	}

	private int countRows(File f) {
		try (BufferedReader br = new BufferedReader(new FileReader(f))) {
			long lines = br.lines().count();
			return (int) Math.max(0, lines - 1);
		} catch (Exception e) {
			return 0;
		}
	}

	public File getProcessedFile(Long id) {
		UploadManagement rec = getById(id);
		if (!"Completed".equals(rec.getStatus())) {
			throw new RuntimeException("File is still being processed.");
		}
		String path = rec.getProcessedFilePath() != null ? rec.getProcessedFilePath() : rec.getFilePath();
		if (path == null)
			throw new RuntimeException("File not found.");
		File f = new File(path);
		if (!f.exists())
			throw new RuntimeException("File missing from disk.");
		return f;
	}

	public String getProcessedFileName(Long id) {
		UploadManagement rec = getById(id);
		return rec.getFileName();
	}
}
