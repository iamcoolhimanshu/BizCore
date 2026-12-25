package com.codewithhimanshu.dynamicform.service;

import com.codewithhimanshu.dynamicform.dto.DynamicFormSectionDto;
import com.codewithhimanshu.dynamicform.entity.DynamicFormSection;
import com.codewithhimanshu.dynamicform.repository.DynamicFormSectionRepository;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DynamicFormSectionService {

    private final DynamicFormSectionRepository sectionRepository;

    public List<DynamicFormSectionDto> getSectionsByExtension(Long extensionId) {
        return sectionRepository.findByExtensionIdAndActiveTrueOrderBySectionOrderAsc(extensionId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public DynamicFormSectionDto createSection(Long extensionId, DynamicFormSectionDto dto, Long accountId) {
        DynamicFormSection entity = DynamicFormSection.builder()
                .extensionId(extensionId)
                .sectionCode(dto.getSectionCode() != null ? dto.getSectionCode() : "SEC_" + System.currentTimeMillis())
                .sectionName(dto.getSectionName() != null ? dto.getSectionName().trim() : "Custom Section")
                .description(dto.getDescription())
                .sectionOrder(dto.getSectionOrder() != null ? dto.getSectionOrder() : 0)
                .collapsible(dto.getCollapsible() != null ? dto.getCollapsible() : true)
                .defaultExpanded(dto.getDefaultExpanded() != null ? dto.getDefaultExpanded() : true)
                .columnLayout(dto.getColumnLayout() != null ? dto.getColumnLayout() : "2-column")
                .visibilityRule(dto.getVisibilityRule())
                .active(true)
                .accountId(accountId != null ? accountId : 1L)
                .build();

        return toDto(sectionRepository.save(entity));
    }

    public DynamicFormSectionDto updateSection(Long id, DynamicFormSectionDto dto) {
        DynamicFormSection entity = sectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Section with ID " + id + " not found"));

        if (dto.getSectionName() != null) entity.setSectionName(dto.getSectionName().trim());
        if (dto.getDescription() != null) entity.setDescription(dto.getDescription());
        if (dto.getSectionOrder() != null) entity.setSectionOrder(dto.getSectionOrder());
        if (dto.getCollapsible() != null) entity.setCollapsible(dto.getCollapsible());
        if (dto.getDefaultExpanded() != null) entity.setDefaultExpanded(dto.getDefaultExpanded());
        if (dto.getColumnLayout() != null) entity.setColumnLayout(dto.getColumnLayout());
        if (dto.getVisibilityRule() != null) entity.setVisibilityRule(dto.getVisibilityRule());

        return toDto(sectionRepository.save(entity));
    }

    public void deleteSection(Long id) {
        DynamicFormSection entity = sectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Section with ID " + id + " not found"));
        entity.setActive(false);
        sectionRepository.save(entity);
    }

    public DynamicFormSectionDto toDto(DynamicFormSection s) {
        return DynamicFormSectionDto.builder()
                .id(s.getId())
                .extensionId(s.getExtensionId())
                .sectionCode(s.getSectionCode())
                .sectionName(s.getSectionName())
                .description(s.getDescription())
                .sectionOrder(s.getSectionOrder())
                .collapsible(s.getCollapsible())
                .defaultExpanded(s.getDefaultExpanded())
                .columnLayout(s.getColumnLayout())
                .visibilityRule(s.getVisibilityRule())
                .active(s.isActive())
                .accountId(s.getAccountId())
                .build();
    }
}
