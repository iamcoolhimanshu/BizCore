package com.codewithhimanshu.databank.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Map;

@Service
public class JsonStorageService {

	@Value("${projectPath:.}")
	private String projectPath;

	private static final DateTimeFormatter FILE_DATE = DateTimeFormatter.ofPattern("yyyy_MM_dd");
	private final ObjectMapper mapper = new ObjectMapper().enable(SerializationFeature.INDENT_OUTPUT);

	public String getUploadRoot() {
		return projectPath + "/src/main/resources/uploads/databank/";
	}

	private String safeFolder(String category) {
		String folder = (category == null || category.isBlank()) ? "uncategorized" : category;
		return folder.trim().toLowerCase().replaceAll("[^a-z0-9_-]+", "_");
	}

	public String writeDataBankJson(String category, String databankName, Object payload) {
		try {
			String folder = safeFolder(category);
			File dir = new File(getUploadRoot() + folder);
			if (!dir.exists()) {
				dir.mkdirs();
			}
			String fileNameBase = safeFolder(databankName != null ? databankName : folder);
			String fileName = folder + "_" + LocalDate.now().format(FILE_DATE) + "_" + fileNameBase + ".json";
			Path filePath = dir.toPath().resolve(fileName);
			mapper.writeValue(filePath.toFile(), payload);
			return folder + "/" + fileName;
		} catch (IOException e) {
			throw new RuntimeException("Failed to write DataBank JSON snapshot: " + e.getMessage(), e);
		}
	}

	public String writeCompanyJson(String category, Long databankId, Long documentId, Object payload) {
		try {
			String folder = safeFolder(category) + "/documents";
			File dir = new File(getUploadRoot() + folder);
			if (!dir.exists()) {
				dir.mkdirs();
			}
			String fileName = "databank_" + databankId + "_doc_" + documentId + ".json";
			Path filePath = dir.toPath().resolve(fileName);
			mapper.writeValue(filePath.toFile(), payload);
			return folder + "/" + fileName;
		} catch (IOException e) {
			throw new RuntimeException("Failed to write company JSON document: " + e.getMessage(), e);
		}
	}

	public String toJson(Object payload) {
		try {
			return mapper.writeValueAsString(payload);
		} catch (IOException e) {
			throw new RuntimeException("Failed to serialize JSON: " + e.getMessage(), e);
		}
	}

	@SuppressWarnings("unchecked")
	public Map<String, Object> readJsonFile(String relativePath) {
		try {
			Path filePath = Path.of(getUploadRoot(), relativePath);
			if (!Files.exists(filePath)) {
				return Map.of();
			}
			String content = Files.readString(filePath, StandardCharsets.UTF_8);
			return mapper.readValue(content, Map.class);
		} catch (IOException e) {
			throw new RuntimeException("Failed to read JSON file: " + e.getMessage(), e);
		}
	}
}
