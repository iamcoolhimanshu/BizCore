package com.codewithhimanshu.dynamicform.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.codewithhimanshu.dynamicform.dto.*;
import com.codewithhimanshu.dynamicform.entity.DynamicFormExtension;
import com.codewithhimanshu.dynamicform.entity.DynamicFormVersion;
import com.codewithhimanshu.dynamicform.repository.DynamicFormExtensionRepository;
import com.codewithhimanshu.dynamicform.repository.DynamicFormVersionRepository;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class DynamicFormVersionService {

    private final DynamicFormVersionRepository versionRepository;
    private final DynamicFormExtensionRepository extensionRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public DynamicFormVersion createVersionSnapshot(DynamicFormExtension extension, DynamicFormExtensionDto fullSnapshotDto,
                                                     String changeSummary, String status, Long userId, String userName) {
        try {
            int nextVersion = 1;
            List<DynamicFormVersion> existing = versionRepository.findByExtensionIdOrderByVersionNumberDesc(extension.getId());
            if (!existing.isEmpty()) {
                nextVersion = existing.get(0).getVersionNumber() + 1;
            }

            String json = objectMapper.writeValueAsString(fullSnapshotDto);

            DynamicFormVersion version = DynamicFormVersion.builder()
                    .extensionId(extension.getId())
                    .versionNumber(nextVersion)
                    .status(status != null ? status : "PUBLISHED")
                    .schemaSnapshot(json)
                    .changeSummary(changeSummary != null ? changeSummary : "Published revision v" + nextVersion)
                    .totalFields(fullSnapshotDto.getFields() != null ? fullSnapshotDto.getFields().size() : 0)
                    .publishedBy(userId)
                    .publishedByName(userName != null ? userName : "Admin")
                    .accountId(extension.getAccountId())
                    .build();

            DynamicFormVersion saved = versionRepository.save(version);
            extension.setCurrentVersion(nextVersion);
            if ("PUBLISHED".equalsIgnoreCase(status)) {
                extension.setPublishedVersionId(saved.getId());
            }
            extensionRepository.save(extension);

            return saved;
        } catch (Exception ex) {
            log.error("Failed to snapshot dynamic form version: {}", ex.getMessage(), ex);
            throw new RuntimeException("Version snapshot creation failed: " + ex.getMessage());
        }
    }

    public List<DynamicFormVersionDto> getVersions(Long extensionId) {
        return versionRepository.findByExtensionIdOrderByVersionNumberDesc(extensionId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public DynamicFormExtensionDto getVersionSnapshot(Long extensionId, Integer versionNumber) {
        DynamicFormVersion version = versionRepository.findByExtensionIdAndVersionNumber(extensionId, versionNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Version v" + versionNumber + " not found for extension " + extensionId));

        try {
            return objectMapper.readValue(version.getSchemaSnapshot(), DynamicFormExtensionDto.class);
        } catch (Exception ex) {
            log.error("Failed to deserialize version snapshot: {}", ex.getMessage());
            throw new RuntimeException("Failed to read version snapshot: " + ex.getMessage());
        }
    }

    public DynamicFormVersionDto toDto(DynamicFormVersion v) {
        return DynamicFormVersionDto.builder()
                .id(v.getId())
                .extensionId(v.getExtensionId())
                .versionNumber(v.getVersionNumber())
                .status(v.getStatus())
                .schemaSnapshot(v.getSchemaSnapshot())
                .changeSummary(v.getChangeSummary())
                .totalFields(v.getTotalFields())
                .publishedAt(v.getPublishedAt())
                .publishedBy(v.getPublishedBy())
                .publishedByName(v.getPublishedByName())
                .build();
    }
}
