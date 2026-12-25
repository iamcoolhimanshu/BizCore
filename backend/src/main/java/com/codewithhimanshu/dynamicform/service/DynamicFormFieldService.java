package com.codewithhimanshu.dynamicform.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.codewithhimanshu.dynamicform.dto.DynamicFormFieldDto;
import com.codewithhimanshu.dynamicform.dto.DynamicFormOptionDto;
import com.codewithhimanshu.dynamicform.entity.DynamicFormField;
import com.codewithhimanshu.dynamicform.entity.DynamicFormOption;
import com.codewithhimanshu.dynamicform.repository.DynamicFormFieldRepository;
import com.codewithhimanshu.dynamicform.repository.DynamicFormOptionRepository;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class DynamicFormFieldService {

    private final DynamicFormFieldRepository fieldRepository;
    private final DynamicFormOptionRepository optionRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<DynamicFormFieldDto> getFieldsByExtension(Long extensionId) {
        return fieldRepository.findByExtensionIdAndActiveTrueOrderByFieldOrderAsc(extensionId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public DynamicFormFieldDto createField(Long extensionId, DynamicFormFieldDto dto, Long accountId) {
        String key = sanitizeFieldKey(dto.getFieldKey(), dto.getFieldLabel());

        DynamicFormField entity = DynamicFormField.builder()
                .extensionId(extensionId)
                .sectionId(dto.getSectionId())
                .fieldKey(key)
                .fieldLabel(dto.getFieldLabel() != null ? dto.getFieldLabel().trim() : "Custom Field")
                .fieldType(dto.getFieldType() != null ? dto.getFieldType().trim().toUpperCase() : "TEXT")
                .placeholder(dto.getPlaceholder())
                .helpText(dto.getHelpText())
                .description(dto.getDescription())
                .defaultValue(dto.getDefaultValue())
                .fieldOrder(dto.getFieldOrder() != null ? dto.getFieldOrder() : 0)
                .fieldWidth(dto.getFieldWidth() != null ? dto.getFieldWidth() : "50%")
                .required(dto.getRequired() != null && dto.getRequired())
                .uniqueField(dto.getUniqueField() != null && dto.getUniqueField())
                .readOnly(dto.getReadOnly() != null && dto.getReadOnly())
                .disabled(dto.getDisabled() != null && dto.getDisabled())
                .hidden(dto.getHidden() != null && dto.getHidden())
                .minLength(dto.getMinLength())
                .maxLength(dto.getMaxLength())
                .minValue(dto.getMinValue())
                .maxValue(dto.getMaxValue())
                .regexPattern(dto.getRegexPattern())
                .regexMessage(dto.getRegexMessage())
                .formulaExpression(dto.getFormulaExpression())
                .lookupTarget(dto.getLookupTarget())
                .optionsJson(dto.getOptionsJson())
                .active(true)
                .accountId(accountId != null ? accountId : 1L)
                .build();

        DynamicFormField saved = fieldRepository.save(entity);

        // Save options if provided in options list
        if (dto.getOptions() != null && !dto.getOptions().isEmpty()) {
            saveFieldOptions(saved.getId(), dto.getOptions(), accountId);
        }

        return toDto(saved);
    }

    public DynamicFormFieldDto updateField(Long id, DynamicFormFieldDto dto) {
        DynamicFormField entity = fieldRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic form field with ID " + id + " not found"));

        if (dto.getFieldLabel() != null) entity.setFieldLabel(dto.getFieldLabel().trim());
        if (dto.getFieldKey() != null) entity.setFieldKey(sanitizeFieldKey(dto.getFieldKey(), entity.getFieldLabel()));
        if (dto.getFieldType() != null) entity.setFieldType(dto.getFieldType().trim().toUpperCase());
        if (dto.getSectionId() != null) entity.setSectionId(dto.getSectionId());
        if (dto.getPlaceholder() != null) entity.setPlaceholder(dto.getPlaceholder());
        if (dto.getHelpText() != null) entity.setHelpText(dto.getHelpText());
        if (dto.getDescription() != null) entity.setDescription(dto.getDescription());
        if (dto.getDefaultValue() != null) entity.setDefaultValue(dto.getDefaultValue());
        if (dto.getFieldOrder() != null) entity.setFieldOrder(dto.getFieldOrder());
        if (dto.getFieldWidth() != null) entity.setFieldWidth(dto.getFieldWidth());
        if (dto.getRequired() != null) entity.setRequired(dto.getRequired());
        if (dto.getUniqueField() != null) entity.setUniqueField(dto.getUniqueField());
        if (dto.getReadOnly() != null) entity.setReadOnly(dto.getReadOnly());
        if (dto.getDisabled() != null) entity.setDisabled(dto.getDisabled());
        if (dto.getHidden() != null) entity.setHidden(dto.getHidden());
        if (dto.getMinLength() != null) entity.setMinLength(dto.getMinLength());
        if (dto.getMaxLength() != null) entity.setMaxLength(dto.getMaxLength());
        if (dto.getMinValue() != null) entity.setMinValue(dto.getMinValue());
        if (dto.getMaxValue() != null) entity.setMaxValue(dto.getMaxValue());
        if (dto.getRegexPattern() != null) entity.setRegexPattern(dto.getRegexPattern());
        if (dto.getRegexMessage() != null) entity.setRegexMessage(dto.getRegexMessage());
        if (dto.getFormulaExpression() != null) entity.setFormulaExpression(dto.getFormulaExpression());
        if (dto.getLookupTarget() != null) entity.setLookupTarget(dto.getLookupTarget());
        if (dto.getOptionsJson() != null) entity.setOptionsJson(dto.getOptionsJson());

        DynamicFormField updated = fieldRepository.save(entity);

        if (dto.getOptions() != null) {
            optionRepository.deleteByFieldId(id);
            saveFieldOptions(id, dto.getOptions(), entity.getAccountId());
        }

        return toDto(updated);
    }

    public void deleteField(Long id) {
        DynamicFormField entity = fieldRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic form field with ID " + id + " not found"));
        entity.setActive(false);
        fieldRepository.save(entity);
    }

    private void saveFieldOptions(Long fieldId, List<DynamicFormOptionDto> options, Long accountId) {
        int order = 0;
        for (DynamicFormOptionDto opt : options) {
            DynamicFormOption optEntity = DynamicFormOption.builder()
                    .fieldId(fieldId)
                    .optionLabel(opt.getOptionLabel() != null ? opt.getOptionLabel().trim() : "")
                    .optionValue(opt.getOptionValue() != null ? opt.getOptionValue().trim() : opt.getOptionLabel())
                    .optionOrder(opt.getOptionOrder() != null ? opt.getOptionOrder() : order++)
                    .defaultOption(opt.getDefaultOption() != null && opt.getDefaultOption())
                    .colorCode(opt.getColorCode())
                    .active(true)
                    .accountId(accountId != null ? accountId : 1L)
                    .build();
            optionRepository.save(optEntity);
        }
    }

    public DynamicFormFieldDto toDto(DynamicFormField f) {
        List<DynamicFormOptionDto> options = optionRepository.findByFieldIdAndActiveTrueOrderByOptionOrderAsc(f.getId()).stream()
                .map(o -> DynamicFormOptionDto.builder()
                        .id(o.getId())
                        .fieldId(o.getFieldId())
                        .optionLabel(o.getOptionLabel())
                        .optionValue(o.getOptionValue())
                        .optionOrder(o.getOptionOrder())
                        .defaultOption(o.getDefaultOption())
                        .colorCode(o.getColorCode())
                        .active(o.isActive())
                        .build())
                .collect(Collectors.toList());

        // Also if optionsJson exists and options table is empty, parse optionsJson
        if (options.isEmpty() && f.getOptionsJson() != null && !f.getOptionsJson().trim().isEmpty()) {
            try {
                List<DynamicFormOptionDto> parsed = objectMapper.readValue(f.getOptionsJson(), new TypeReference<List<DynamicFormOptionDto>>() {});
                if (parsed != null) options.addAll(parsed);
            } catch (Exception ignored) { }
        }

        return DynamicFormFieldDto.builder()
                .id(f.getId())
                .extensionId(f.getExtensionId())
                .sectionId(f.getSectionId())
                .fieldKey(f.getFieldKey())
                .fieldLabel(f.getFieldLabel())
                .fieldType(f.getFieldType())
                .placeholder(f.getPlaceholder())
                .helpText(f.getHelpText())
                .description(f.getDescription())
                .defaultValue(f.getDefaultValue())
                .fieldOrder(f.getFieldOrder())
                .fieldWidth(f.getFieldWidth())
                .required(f.getRequired())
                .uniqueField(f.getUniqueField())
                .readOnly(f.getReadOnly())
                .disabled(f.getDisabled())
                .hidden(f.getHidden())
                .minLength(f.getMinLength())
                .maxLength(f.getMaxLength())
                .minValue(f.getMinValue())
                .maxValue(f.getMaxValue())
                .regexPattern(f.getRegexPattern())
                .regexMessage(f.getRegexMessage())
                .formulaExpression(f.getFormulaExpression())
                .lookupTarget(f.getLookupTarget())
                .optionsJson(f.getOptionsJson())
                .active(f.isActive())
                .accountId(f.getAccountId())
                .options(options)
                .build();
    }

    private String sanitizeFieldKey(String key, String fallbackLabel) {
        if (key != null && !key.trim().isEmpty()) {
            return key.trim().replaceAll("[^a-zA-Z0-9_]", "_");
        }
        if (fallbackLabel != null && !fallbackLabel.trim().isEmpty()) {
            String sanitized = fallbackLabel.trim().toLowerCase().replaceAll("[^a-z0-9]", "_");
            return sanitized.replaceAll("_+", "_");
        }
        return "custom_field_" + System.currentTimeMillis();
    }
}
