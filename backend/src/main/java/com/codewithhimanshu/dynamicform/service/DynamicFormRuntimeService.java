package com.codewithhimanshu.dynamicform.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.codewithhimanshu.dynamicform.dto.*;
import com.codewithhimanshu.dynamicform.entity.DynamicFormExtension;
import com.codewithhimanshu.dynamicform.entity.DynamicFormField;
import com.codewithhimanshu.dynamicform.entity.DynamicFormValue;
import com.codewithhimanshu.dynamicform.repository.DynamicFormExtensionRepository;
import com.codewithhimanshu.dynamicform.repository.DynamicFormFieldRepository;
import com.codewithhimanshu.dynamicform.repository.DynamicFormValueRepository;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class DynamicFormRuntimeService {

    private final DynamicFormExtensionRepository extensionRepository;
    private final DynamicFormFieldRepository fieldRepository;
    private final DynamicFormValueRepository valueRepository;
    private final DynamicFormExtensionService extensionService;
    private final DynamicFormAuditService auditService;
    private final AppUserService appUserService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public DynamicFormRuntimeSchemaDto getRuntimeSchema(String module, String entity, String recordId) {
        DynamicFormExtension ext = findPublishedExtension(module, entity);
        if (ext == null) {
            return null; // No published dynamic extension for this entity
        }

        DynamicFormExtensionDto extDto = extensionService.getExtensionById(ext.getId());

        Map<String, Object> recordValues = new HashMap<>();
        if (recordId != null && !recordId.trim().isEmpty() && !"null".equalsIgnoreCase(recordId.trim())) {
            List<DynamicFormValue> dbValues = valueRepository.findByTargetModuleAndTargetEntityAndRecordIdAndActiveTrue(
                    ext.getTargetModule(), ext.getTargetEntity(), recordId.trim());

            for (DynamicFormValue val : dbValues) {
                Object typedVal = resolveTypedValue(val);
                if (typedVal != null) {
                    recordValues.put(val.getFieldKey(), typedVal);
                }
            }
        }

        return DynamicFormRuntimeSchemaDto.builder()
                .extensionId(ext.getId())
                .extensionCode(ext.getExtensionCode())
                .extensionName(ext.getExtensionName())
                .targetModule(ext.getTargetModule())
                .targetEntity(ext.getTargetEntity())
                .targetForm(ext.getTargetForm())
                .version(ext.getCurrentVersion())
                .sections(extDto.getSections())
                .fields(extDto.getFields())
                .rules(extDto.getRules())
                .recordValues(recordValues)
                .build();
    }

    public Map<String, Object> saveRuntimeValues(String module, String entity, String recordId, Map<String, Object> values) {
        if (recordId == null || recordId.trim().isEmpty()) {
            throw new IllegalArgumentException("Record ID cannot be empty when persisting dynamic form values.");
        }

        DynamicFormExtension ext = findPublishedExtension(module, entity);
        if (ext == null) {
            throw new ResourceNotFoundException("No published extension found for module: " + module + ", entity: " + entity);
        }

        AppUser user = getCurrentUserSafe();
        Long userId = user != null ? user.getUserId() : 1L;
        String userName = user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : "System";
        Long accountId = resolveAccountId(user);

        // Fetch defined fields for validation and typed mapping
        List<DynamicFormField> fields = fieldRepository.findByExtensionIdAndActiveTrueOrderByFieldOrderAsc(ext.getId());
        Map<String, DynamicFormField> fieldMap = new HashMap<>();
        for (DynamicFormField f : fields) {
            fieldMap.put(f.getFieldKey(), f);
        }

        // Validate mandatory & typed fields
        validateRuntimeValues(fields, values);

        Map<String, Object> savedResult = new HashMap<>();

        for (Map.Entry<String, Object> entry : values.entrySet()) {
            String key = entry.getKey();
            Object rawVal = entry.getValue();

            DynamicFormField fieldDef = fieldMap.get(key);
            String fieldType = fieldDef != null ? fieldDef.getFieldType() : "TEXT";

            Optional<DynamicFormValue> optVal = valueRepository
                    .findByTargetModuleAndTargetEntityAndRecordIdAndFieldKeyAndActiveTrue(
                            ext.getTargetModule(), ext.getTargetEntity(), recordId, key);

            DynamicFormValue valEntity = optVal.orElseGet(() -> DynamicFormValue.builder()
                    .extensionId(ext.getId())
                    .fieldId(fieldDef != null ? fieldDef.getId() : null)
                    .targetModule(ext.getTargetModule())
                    .targetEntity(ext.getTargetEntity())
                    .recordId(recordId)
                    .fieldKey(key)
                    .fieldType(fieldType)
                    .active(true)
                    .accountId(accountId)
                    .createdBy(userId)
                    .build());

            applyTypedValue(valEntity, rawVal, fieldType);
            valEntity.setUpdatedBy(userId);

            DynamicFormValue saved = valueRepository.save(valEntity);
            savedResult.put(key, resolveTypedValue(saved));
        }

        auditService.logAudit(ext.getId(), ext.getExtensionCode(), "VALUES_SAVED",
                "Updated " + values.size() + " dynamic values for record " + recordId, userId, userName, accountId);

        return savedResult;
    }

    public void deleteRuntimeValues(String module, String entity, String recordId) {
        valueRepository.deleteByTargetModuleAndTargetEntityAndRecordId(module, entity, recordId);
    }

    private void validateRuntimeValues(List<DynamicFormField> fields, Map<String, Object> values) {
        List<String> errors = new ArrayList<>();

        for (DynamicFormField f : fields) {
            Object val = values != null ? values.get(f.getFieldKey()) : null;
            boolean isBlank = val == null || (val instanceof String && ((String) val).trim().isEmpty());

            if (f.getRequired() != null && f.getRequired() && isBlank) {
                errors.add("Field '" + f.getFieldLabel() + "' is required.");
            }

            if (!isBlank && f.getMinLength() != null && val.toString().length() < f.getMinLength()) {
                errors.add("Field '" + f.getFieldLabel() + "' must be at least " + f.getMinLength() + " characters.");
            }

            if (!isBlank && f.getMaxLength() != null && val.toString().length() > f.getMaxLength()) {
                errors.add("Field '" + f.getFieldLabel() + "' cannot exceed " + f.getMaxLength() + " characters.");
            }

            if (!isBlank && f.getRegexPattern() != null && !f.getRegexPattern().trim().isEmpty()) {
                try {
                    if (!val.toString().matches(f.getRegexPattern())) {
                        String msg = f.getRegexMessage() != null && !f.getRegexMessage().trim().isEmpty()
                                ? f.getRegexMessage()
                                : "Field '" + f.getFieldLabel() + "' has an invalid format.";
                        errors.add(msg);
                    }
                } catch (Exception ignored) { }
            }
        }

        if (!errors.isEmpty()) {
            throw new IllegalArgumentException("Dynamic Form validation failed: " + String.join("; ", errors));
        }
    }

    private void applyTypedValue(DynamicFormValue entity, Object rawVal, String fieldType) {
        if (rawVal == null) {
            entity.setTextValue(null);
            entity.setNumberValue(null);
            entity.setBooleanValue(null);
            entity.setDateValue(null);
            entity.setJsonValue(null);
            return;
        }

        String type = fieldType != null ? fieldType.toUpperCase() : "TEXT";

        if ("NUMBER".equals(type) || "DECIMAL".equals(type) || "CURRENCY".equals(type) || "PERCENTAGE".equals(type) || "RATING".equals(type)) {
            try {
                double num = Double.parseDouble(rawVal.toString().trim());
                entity.setNumberValue(num);
                entity.setTextValue(String.valueOf(num));
            } catch (Exception e) {
                entity.setTextValue(rawVal.toString());
            }
        } else if ("CHECKBOX".equals(type) || "TOGGLE".equals(type)) {
            boolean b = Boolean.parseBoolean(rawVal.toString().trim());
            entity.setBooleanValue(b);
            entity.setTextValue(String.valueOf(b));
        } else if ("MULTI_SELECT".equals(type) || "DATE_RANGE".equals(type) || rawVal instanceof Collection || rawVal instanceof Map) {
            try {
                String json = objectMapper.writeValueAsString(rawVal);
                entity.setJsonValue(json);
                entity.setTextValue(json);
            } catch (Exception e) {
                entity.setTextValue(rawVal.toString());
            }
        } else {
            entity.setTextValue(rawVal.toString());
        }
    }

    private Object resolveTypedValue(DynamicFormValue val) {
        if (val == null) return null;
        String type = val.getFieldType() != null ? val.getFieldType().toUpperCase() : "TEXT";

        if (("NUMBER".equals(type) || "DECIMAL".equals(type) || "CURRENCY".equals(type) || "PERCENTAGE".equals(type) || "RATING".equals(type)) && val.getNumberValue() != null) {
            return val.getNumberValue();
        }
        if (("CHECKBOX".equals(type) || "TOGGLE".equals(type)) && val.getBooleanValue() != null) {
            return val.getBooleanValue();
        }
        if (val.getJsonValue() != null && !val.getJsonValue().trim().isEmpty()) {
            try {
                if (val.getJsonValue().trim().startsWith("[")) {
                    return objectMapper.readValue(val.getJsonValue(), List.class);
                } else if (val.getJsonValue().trim().startsWith("{")) {
                    return objectMapper.readValue(val.getJsonValue(), Map.class);
                }
            } catch (Exception ignored) { }
            return val.getJsonValue();
        }
        return val.getTextValue();
    }

    private DynamicFormExtension findPublishedExtension(String module, String entity) {
        List<DynamicFormExtension> matches = extensionRepository
                .findByTargetModuleAndTargetEntityAndStatusAndActiveTrueAndDeletedFalse(module, entity, "PUBLISHED");
        if (!matches.isEmpty()) {
            return matches.get(0);
        }

        // Try case-insensitive fallback on module
        List<DynamicFormExtension> allActive = extensionRepository.findAll();
        for (DynamicFormExtension ext : allActive) {
            if (!ext.isDeleted() && ext.isActive() && "PUBLISHED".equalsIgnoreCase(ext.getStatus())) {
                if (ext.getTargetModule().equalsIgnoreCase(module)) {
                    if (entity == null || entity.isEmpty() || ext.getTargetEntity().equalsIgnoreCase(entity)) {
                        return ext;
                    }
                }
            }
        }
        return null;
    }

    private AppUser getCurrentUserSafe() {
        try {
            return appUserService.getLoggedInUser();
        } catch (Exception ex) {
            return null;
        }
    }

    private Long resolveAccountId(AppUser user) {
        if (user != null && user.getAccount() != null && user.getAccount().getAccount_id() != null) {
            return user.getAccount().getAccount_id();
        }
        try {
            return appUserService.getLoggedInUserAccountId();
        } catch (Exception ignored) {
            return 1L;
        }
    }
}
