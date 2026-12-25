package com.codewithhimanshu.dynamicform.controller;

import com.codewithhimanshu.dynamicform.dto.DynamicModuleDiscoveryDto;
import com.codewithhimanshu.dynamicform.service.DynamicModuleDiscoveryService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.*;

@Slf4j
@RestController
@RequestMapping("/api/dynamic-form")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
@Api(tags = "Dynamic Form Discovery & Assets", description = "Module Discovery & Asset Uploads")
public class DynamicFormDiscoveryController {

    private final DynamicModuleDiscoveryService discoveryService;

    @GetMapping("/modules")
    @ApiOperation(value = "Discover all registered modules and supported screens dynamically from menu registry")
    public ResponseEntity<List<DynamicModuleDiscoveryDto>> getAvailableModules() {
        return ResponseEntity.ok(discoveryService.discoverModules());
    }

    @PostMapping("/upload")
    @ApiOperation(value = "Upload files, photos, or signature assets for dynamic fields")
    public ResponseEntity<Map<String, Object>> uploadDynamicFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "module", required = false, defaultValue = "dynamic") String module) {

        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload empty file.");
        }

        try {
            String originalFilename = file.getOriginalFilename();
            String cleanName = originalFilename != null ? originalFilename.replaceAll("[^a-zA-Z0-9.-]", "_") : "upload.dat";
            String uniqueName = System.currentTimeMillis() + "_" + cleanName;

            File uploadDir = new File("src/main/resources/uploads/dynamicform/" + module);
            if (!uploadDir.exists()) {
                uploadDir.mkdirs();
            }

            File targetFile = new File(uploadDir, uniqueName);
            try (InputStream in = file.getInputStream(); OutputStream out = new FileOutputStream(targetFile)) {
                byte[] buffer = new byte[8192];
                int bytesRead;
                while ((bytesRead = in.read(buffer)) != -1) {
                    out.write(buffer, 0, bytesRead);
                }
            }

            String fileUrl = "/uploads/dynamicform/" + module + "/" + uniqueName;

            Map<String, Object> resp = new HashMap<>();
            resp.put("fileName", originalFilename);
            resp.put("storedName", uniqueName);
            resp.put("url", fileUrl);
            resp.put("size", file.getSize());
            resp.put("contentType", file.getContentType());
            return ResponseEntity.ok(resp);
        } catch (Exception ex) {
            log.error("File upload failed: {}", ex.getMessage(), ex);
            throw new RuntimeException("File upload failed: " + ex.getMessage());
        }
    }
}
