package com.codewithhimanshu.dynamicform.service;

import com.codewithhimanshu.dynamicform.dto.*;
import com.codewithhimanshu.dynamicform.entity.*;
import com.codewithhimanshu.dynamicform.repository.*;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class DynamicFormExtensionService {

    private final DynamicFormExtensionRepository extensionRepository;
    private final DynamicFormSectionRepository sectionRepository;
    private final DynamicFormFieldRepository fieldRepository;
    private final DynamicFormOptionRepository optionRepository;
    private final DynamicFormRuleRepository ruleRepository;
    private final DynamicFormVersionService versionService;
    private final DynamicFormAuditService auditService;
    private final DynamicFormFieldService fieldService;
    private final DynamicFormSectionService sectionService;
    private final DynamicFormRuleService ruleService;
    private final AppUserService appUserService;

    public synchronized String generateExtensionCode(String targetModule) {
        String mod = (targetModule != null && !targetModule.trim().isEmpty())
                ? targetModule.trim().toUpperCase().replaceAll("[^A-Z0-9]", "")
                : "GEN";
        if (mod.length() > 4) {
            mod = mod.substring(0, 4);
        }
        String year = String.valueOf(LocalDate.now().getYear());
        long count = extensionRepository.count() + 1;
        String candidate = String.format("EXT-%s-%s-%04d", mod, year, count);
        int salt = 1;
        while (extensionRepository.existsByExtensionCode(candidate)) {
            candidate = String.format("EXT-%s-%s-%04d", mod, year, count + (salt++));
        }
        return candidate;
    }

    public DynamicFormExtensionDto createExtension(DynamicFormExtensionDto dto) {
        AppUser user = getCurrentUserSafe();
        Long userId = user != null ? user.getUserId() : 1L;
        String userName = user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : "System";
        Long accountId = resolveAccountId(user);

        String code = dto.getExtensionCode();
        if (code == null || code.trim().isEmpty()) {
            code = generateExtensionCode(dto.getTargetModule());
        } else {
            code = code.trim().toUpperCase();
            if (extensionRepository.existsByExtensionCode(code)) {
                throw new IllegalArgumentException("Extension code '" + code + "' already exists.");
            }
        }

        DynamicFormExtension entity = DynamicFormExtension.builder()
                .extensionCode(code)
                .extensionName(dto.getExtensionName() != null ? dto.getExtensionName().trim() : "New Dynamic Form Extension")
                .description(dto.getDescription())
                .targetModule(dto.getTargetModule() != null ? dto.getTargetModule().trim() : "Customer")
                .targetEntity(dto.getTargetEntity() != null ? dto.getTargetEntity().trim() : "Customer")
                .targetForm(dto.getTargetForm() != null ? dto.getTargetForm().trim() : "CustomerForm")
                .extensionCategory(dto.getExtensionCategory() != null ? dto.getExtensionCategory().trim() : "General")
                .status(dto.getStatus() != null ? dto.getStatus().trim().toUpperCase() : "DRAFT")
                .currentVersion(1)
                .totalFields(0)
                .active(true)
                .deleted(false)
                .accountId(accountId)
                .createdBy(userId)
                .createdByName(userName)
                .updatedBy(userId)
                .updatedByName(userName)
                .build();

        DynamicFormExtension saved = extensionRepository.save(entity);

        // If no sections provided, create default section
        if (dto.getSections() == null || dto.getSections().isEmpty()) {
            DynamicFormSection defaultSec = DynamicFormSection.builder()
                    .extensionId(saved.getId())
                    .sectionCode("SEC_GENERAL")
                    .sectionName("General Information")
                    .description("Custom fields for " + saved.getTargetForm())
                    .sectionOrder(0)
                    .collapsible(true)
                    .defaultExpanded(true)
                    .columnLayout("2-column")
                    .active(true)
                    .accountId(accountId)
                    .build();
            sectionRepository.save(defaultSec);
        } else {
            saveSectionsAndFields(saved.getId(), dto.getSections(), accountId);
        }

        if (dto.getRules() != null && !dto.getRules().isEmpty()) {
            for (DynamicFormRuleDto r : dto.getRules()) {
                ruleService.createRule(saved.getId(), r, accountId);
            }
        }

        auditService.logAudit(saved.getId(), saved.getExtensionCode(), "CREATED",
                "Extension created: " + saved.getExtensionName(), userId, userName, accountId);

        return getExtensionById(saved.getId());
    }

    public Page<DynamicFormExtensionDto> getAllExtensions(String search, String module, String status, Pageable pageable) {
        Specification<DynamicFormExtension> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isFalse(root.get("deleted")));

            if (search != null && !search.trim().isEmpty()) {
                String term = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("extensionName")), term),
                        cb.like(cb.lower(root.get("extensionCode")), term),
                        cb.like(cb.lower(root.get("targetModule")), term),
                        cb.like(cb.lower(root.get("targetForm")), term)
                ));
            }

            if (module != null && !module.trim().isEmpty() && !"ALL".equalsIgnoreCase(module.trim())) {
                predicates.add(cb.equal(cb.lower(root.get("targetModule")), module.trim().toLowerCase()));
            }

            if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status.trim())) {
                predicates.add(cb.equal(cb.upper(root.get("status")), status.trim().toUpperCase()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return extensionRepository.findAll(spec, pageable).map(this::toSummaryDto);
    }

    public DynamicFormExtensionDto getExtensionById(Long id) {
        DynamicFormExtension ext = extensionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic Form Extension not found: " + id));

        if (ext.isDeleted()) {
            throw new ResourceNotFoundException("Extension " + id + " has been deleted.");
        }

        List<DynamicFormSection> sections = sectionRepository.findByExtensionIdAndActiveTrueOrderBySectionOrderAsc(id);
        List<DynamicFormField> fields = fieldRepository.findByExtensionIdAndActiveTrueOrderByFieldOrderAsc(id);
        List<DynamicFormRule> rules = ruleRepository.findByExtensionIdAndActiveTrueOrderByRuleOrderAsc(id);

        Map<Long, List<DynamicFormFieldDto>> fieldsBySection = new HashMap<>();
        List<DynamicFormFieldDto> allFieldDtos = fields.stream()
                .map(f -> {
                    DynamicFormFieldDto fd = fieldService.toDto(f);
                    if (f.getSectionId() != null) {
                        fieldsBySection.computeIfAbsent(f.getSectionId(), k -> new ArrayList<>()).add(fd);
                    }
                    return fd;
                })
                .collect(Collectors.toList());

        List<DynamicFormSectionDto> sectionDtos = sections.stream()
                .map(s -> {
                    DynamicFormSectionDto sd = sectionService.toDto(s);
                    sd.setFields(fieldsBySection.getOrDefault(s.getId(), new ArrayList<>()));
                    return sd;
                })
                .collect(Collectors.toList());

        List<DynamicFormRuleDto> ruleDtos = rules.stream()
                .map(ruleService::toDto)
                .collect(Collectors.toList());

        DynamicFormExtensionDto dto = toSummaryDto(ext);
        dto.setSections(sectionDtos);
        dto.setFields(allFieldDtos);
        dto.setRules(ruleDtos);
        return dto;
    }

    public DynamicFormExtensionDto updateExtension(Long id, DynamicFormExtensionDto dto) {
        AppUser user = getCurrentUserSafe();
        Long userId = user != null ? user.getUserId() : 1L;
        String userName = user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : "System";

        DynamicFormExtension ext = extensionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic Form Extension not found: " + id));

        if (dto.getExtensionName() != null) ext.setExtensionName(dto.getExtensionName().trim());
        if (dto.getDescription() != null) ext.setDescription(dto.getDescription());
        if (dto.getTargetModule() != null) ext.setTargetModule(dto.getTargetModule().trim());
        if (dto.getTargetEntity() != null) ext.setTargetEntity(dto.getTargetEntity().trim());
        if (dto.getTargetForm() != null) ext.setTargetForm(dto.getTargetForm().trim());
        if (dto.getExtensionCategory() != null) ext.setExtensionCategory(dto.getExtensionCategory().trim());
        if (dto.getStatus() != null) ext.setStatus(dto.getStatus().trim().toUpperCase());
        ext.setUpdatedBy(userId);
        ext.setUpdatedByName(userName);

        // Synchronize sections & fields if provided
        if (dto.getSections() != null) {
            saveSectionsAndFields(id, dto.getSections(), ext.getAccountId());
        }

        // Synchronize rules if provided
        if (dto.getRules() != null) {
            ruleRepository.deleteByExtensionId(id);
            for (DynamicFormRuleDto r : dto.getRules()) {
                ruleService.createRule(id, r, ext.getAccountId());
            }
        }

        long fieldCount = fieldRepository.countByExtensionIdAndActiveTrue(id);
        ext.setTotalFields((int) fieldCount);

        extensionRepository.save(ext);
        auditService.logAudit(id, ext.getExtensionCode(), "UPDATED", "Updated extension configuration", userId, userName, ext.getAccountId());

        return getExtensionById(id);
    }

    public DynamicFormExtensionDto cloneExtension(Long id) {
        DynamicFormExtension original = extensionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic Form Extension not found: " + id));

        AppUser user = getCurrentUserSafe();
        Long userId = user != null ? user.getUserId() : 1L;
        String userName = user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : "System";

        String newCode = generateExtensionCode(original.getTargetModule());
        DynamicFormExtension cloned = DynamicFormExtension.builder()
                .extensionCode(newCode)
                .extensionName(original.getExtensionName() + " (Copy)")
                .description("Cloned from " + original.getExtensionCode() + ": " + original.getDescription())
                .targetModule(original.getTargetModule())
                .targetEntity(original.getTargetEntity())
                .targetForm(original.getTargetForm())
                .extensionCategory(original.getExtensionCategory())
                .status("DRAFT")
                .currentVersion(1)
                .totalFields(original.getTotalFields())
                .active(true)
                .deleted(false)
                .accountId(original.getAccountId())
                .createdBy(userId)
                .createdByName(userName)
                .updatedBy(userId)
                .updatedByName(userName)
                .build();

        DynamicFormExtension savedCloned = extensionRepository.save(cloned);

        // Copy sections & fields
        List<DynamicFormSection> origSections = sectionRepository.findByExtensionIdAndActiveTrueOrderBySectionOrderAsc(id);
        Map<Long, Long> oldSecToNewSec = new HashMap<>();
        for (DynamicFormSection os : origSections) {
            DynamicFormSection ns = DynamicFormSection.builder()
                    .extensionId(savedCloned.getId())
                    .sectionCode(os.getSectionCode() + "_copy")
                    .sectionName(os.getSectionName())
                    .description(os.getDescription())
                    .sectionOrder(os.getSectionOrder())
                    .collapsible(os.getCollapsible())
                    .defaultExpanded(os.getDefaultExpanded())
                    .columnLayout(os.getColumnLayout())
                    .visibilityRule(os.getVisibilityRule())
                    .active(true)
                    .accountId(savedCloned.getAccountId())
                    .build();
            DynamicFormSection savedNs = sectionRepository.save(ns);
            oldSecToNewSec.put(os.getId(), savedNs.getId());
        }

        List<DynamicFormField> origFields = fieldRepository.findByExtensionIdAndActiveTrueOrderByFieldOrderAsc(id);
        for (DynamicFormField of : origFields) {
            Long newSecId = of.getSectionId() != null ? oldSecToNewSec.get(of.getSectionId()) : null;
            DynamicFormField nf = DynamicFormField.builder()
                    .extensionId(savedCloned.getId())
                    .sectionId(newSecId)
                    .fieldKey(of.getFieldKey())
                    .fieldLabel(of.getFieldLabel())
                    .fieldType(of.getFieldType())
                    .placeholder(of.getPlaceholder())
                    .helpText(of.getHelpText())
                    .description(of.getDescription())
                    .defaultValue(of.getDefaultValue())
                    .fieldOrder(of.getFieldOrder())
                    .fieldWidth(of.getFieldWidth())
                    .required(of.getRequired())
                    .uniqueField(of.getUniqueField())
                    .readOnly(of.getReadOnly())
                    .disabled(of.getDisabled())
                    .hidden(of.getHidden())
                    .minLength(of.getMinLength())
                    .maxLength(of.getMaxLength())
                    .minValue(of.getMinValue())
                    .maxValue(of.getMaxValue())
                    .regexPattern(of.getRegexPattern())
                    .regexMessage(of.getRegexMessage())
                    .formulaExpression(of.getFormulaExpression())
                    .lookupTarget(of.getLookupTarget())
                    .optionsJson(of.getOptionsJson())
                    .active(true)
                    .accountId(savedCloned.getAccountId())
                    .build();
            DynamicFormField savedNf = fieldRepository.save(nf);

            // Copy options
            List<DynamicFormOption> origOptions = optionRepository.findByFieldIdAndActiveTrueOrderByOptionOrderAsc(of.getId());
            for (DynamicFormOption oo : origOptions) {
                DynamicFormOption no = DynamicFormOption.builder()
                        .fieldId(savedNf.getId())
                        .optionLabel(oo.getOptionLabel())
                        .optionValue(oo.getOptionValue())
                        .optionOrder(oo.getOptionOrder())
                        .defaultOption(oo.getDefaultOption())
                        .colorCode(oo.getColorCode())
                        .active(true)
                        .accountId(savedCloned.getAccountId())
                        .build();
                optionRepository.save(no);
            }
        }

        // Copy rules
        List<DynamicFormRule> origRules = ruleRepository.findByExtensionIdAndActiveTrueOrderByRuleOrderAsc(id);
        for (DynamicFormRule or : origRules) {
            DynamicFormRule nr = DynamicFormRule.builder()
                    .extensionId(savedCloned.getId())
                    .ruleName(or.getRuleName())
                    .ruleOrder(or.getRuleOrder())
                    .logicalOperator(or.getLogicalOperator())
                    .conditionsJson(or.getConditionsJson())
                    .actionsJson(or.getActionsJson())
                    .active(true)
                    .accountId(savedCloned.getAccountId())
                    .build();
            ruleRepository.save(nr);
        }

        auditService.logAudit(savedCloned.getId(), savedCloned.getExtensionCode(), "CLONED",
                "Cloned from " + original.getExtensionCode(), userId, userName, savedCloned.getAccountId());

        return getExtensionById(savedCloned.getId());
    }

    public DynamicFormValidationResultDto validateExtension(Long id) {
        DynamicFormExtensionDto ext = getExtensionById(id);
        List<String> errors = new ArrayList<>();
        List<String> warnings = new ArrayList<>();

        if (ext.getSections() == null || ext.getSections().isEmpty()) {
            errors.add("Extension must contain at least one section.");
        }

        if (ext.getFields() == null || ext.getFields().isEmpty()) {
            warnings.add("Extension has no custom fields configured.");
        } else {
            Set<String> seenKeys = new HashSet<>();
            for (DynamicFormFieldDto f : ext.getFields()) {
                if (f.getFieldKey() == null || f.getFieldKey().trim().isEmpty()) {
                    errors.add("Field '" + f.getFieldLabel() + "' is missing an API Name / Field Key.");
                } else {
                    String normKey = f.getFieldKey().trim().toLowerCase();
                    if (seenKeys.contains(normKey)) {
                        errors.add("Duplicate API name found: '" + f.getFieldKey() + "'. Field keys must be unique.");
                    }
                    seenKeys.add(normKey);
                }

                if (("DROPDOWN".equalsIgnoreCase(f.getFieldType()) || "RADIO".equalsIgnoreCase(f.getFieldType()) || "MULTI_SELECT".equalsIgnoreCase(f.getFieldType()))
                        && (f.getOptions() == null || f.getOptions().isEmpty())
                        && (f.getOptionsJson() == null || f.getOptionsJson().trim().isEmpty())) {
                    warnings.add("Selectable field '" + f.getFieldLabel() + "' has no options configured.");
                }
            }
        }

        return DynamicFormValidationResultDto.builder()
                .valid(errors.isEmpty())
                .errors(errors)
                .warnings(warnings)
                .build();
    }

    public DynamicFormExtensionDto publishExtension(Long id) {
        DynamicFormValidationResultDto val = validateExtension(id);
        if (!val.isValid()) {
            throw new IllegalArgumentException("Cannot publish extension due to validation errors: " + String.join(", ", val.getErrors()));
        }

        DynamicFormExtension ext = extensionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic Form Extension not found: " + id));

        AppUser user = getCurrentUserSafe();
        Long userId = user != null ? user.getUserId() : 1L;
        String userName = user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : "System";

        DynamicFormExtensionDto fullSnapshot = getExtensionById(id);

        DynamicFormVersion version = versionService.createVersionSnapshot(ext, fullSnapshot,
                "Published revision", "PUBLISHED", userId, userName);

        ext.setStatus("PUBLISHED");
        ext.setActive(true);
        ext.setPublishedVersionId(version.getId());
        ext.setUpdatedBy(userId);
        ext.setUpdatedByName(userName);
        extensionRepository.save(ext);

        auditService.logAudit(id, ext.getExtensionCode(), "PUBLISHED",
                "Extension published as version v" + version.getVersionNumber(), userId, userName, ext.getAccountId());

        return getExtensionById(id);
    }

    public DynamicFormExtensionDto unpublishExtension(Long id) {
        DynamicFormExtension ext = extensionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic Form Extension not found: " + id));

        AppUser user = getCurrentUserSafe();
        Long userId = user != null ? user.getUserId() : 1L;
        String userName = user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : "System";

        ext.setStatus("INACTIVE");
        ext.setActive(false);
        ext.setUpdatedBy(userId);
        ext.setUpdatedByName(userName);
        extensionRepository.save(ext);

        auditService.logAudit(id, ext.getExtensionCode(), "UNPUBLISHED",
                "Extension deactivated / unpublished", userId, userName, ext.getAccountId());

        return getExtensionById(id);
    }

    public DynamicFormExtensionDto rollbackToVersion(Long id, Long versionId) {
        DynamicFormExtension ext = extensionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic Form Extension not found: " + id));

        DynamicFormVersion version = versionService.getVersions(id).stream()
                .filter(v -> v.getId().equals(versionId))
                .findFirst()
                .map(v -> DynamicFormVersion.builder().id(v.getId()).versionNumber(v.getVersionNumber()).schemaSnapshot(v.getSchemaSnapshot()).build())
                .orElseThrow(() -> new ResourceNotFoundException("Version ID " + versionId + " not found for extension " + id));

        DynamicFormExtensionDto snapshot = versionService.getVersionSnapshot(id, version.getVersionNumber());

        AppUser user = getCurrentUserSafe();
        Long userId = user != null ? user.getUserId() : 1L;
        String userName = user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : "System";

        // Restore layout from snapshot
        updateExtension(id, snapshot);

        auditService.logAudit(id, ext.getExtensionCode(), "ROLLED_BACK",
                "Rolled back layout to version v" + version.getVersionNumber(), userId, userName, ext.getAccountId());

        return getExtensionById(id);
    }

    public void deleteExtension(Long id) {
        DynamicFormExtension ext = extensionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic Form Extension not found: " + id));

        AppUser user = getCurrentUserSafe();
        Long userId = user != null ? user.getUserId() : 1L;
        String userName = user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : "System";

        ext.setDeleted(true);
        ext.setActive(false);
        ext.setStatus("ARCHIVED");
        ext.setUpdatedBy(userId);
        ext.setUpdatedByName(userName);
        extensionRepository.save(ext);

        auditService.logAudit(id, ext.getExtensionCode(), "DELETED",
                "Extension soft-deleted / archived", userId, userName, ext.getAccountId());
    }

    public DynamicFormDashboardStatsDto getDashboardStats() {
        long total = extensionRepository.countByDeletedFalse();
        long published = extensionRepository.countByStatusAndDeletedFalse("PUBLISHED");
        long draft = extensionRepository.countByStatusAndDeletedFalse("DRAFT");
        long customFields = fieldRepository.countByActiveTrue();
        long activeMods = extensionRepository.countDistinctActiveModules();

        return DynamicFormDashboardStatsDto.builder()
                .totalExtensions(total)
                .publishedExtensions(published)
                .draftExtensions(draft)
                .totalCustomFields(customFields)
                .activeModules(activeMods)
                .recentlyUpdated(LocalDateTime.now())
                .build();
    }

    private void saveSectionsAndFields(Long extensionId, List<DynamicFormSectionDto> sections, Long accountId) {
        // Soft reset old sections and fields for clean sync
        sectionRepository.deleteByExtensionId(extensionId);
        fieldRepository.deleteByExtensionId(extensionId);

        int secOrder = 0;
        int totalFieldsCount = 0;

        for (DynamicFormSectionDto sDto : sections) {
            DynamicFormSection secEntity = DynamicFormSection.builder()
                    .extensionId(extensionId)
                    .sectionCode(sDto.getSectionCode() != null ? sDto.getSectionCode() : "SEC_" + (secOrder + 1))
                    .sectionName(sDto.getSectionName() != null ? sDto.getSectionName().trim() : "Section " + (secOrder + 1))
                    .description(sDto.getDescription())
                    .sectionOrder(sDto.getSectionOrder() != null ? sDto.getSectionOrder() : secOrder++)
                    .collapsible(sDto.getCollapsible() != null ? sDto.getCollapsible() : true)
                    .defaultExpanded(sDto.getDefaultExpanded() != null ? sDto.getDefaultExpanded() : true)
                    .columnLayout(sDto.getColumnLayout() != null ? sDto.getColumnLayout() : "2-column")
                    .visibilityRule(sDto.getVisibilityRule())
                    .active(true)
                    .accountId(accountId)
                    .build();
            DynamicFormSection savedSec = sectionRepository.save(secEntity);

            if (sDto.getFields() != null) {
                int fOrder = 0;
                for (DynamicFormFieldDto fDto : sDto.getFields()) {
                    fDto.setSectionId(savedSec.getId());
                    fDto.setFieldOrder(fDto.getFieldOrder() != null ? fDto.getFieldOrder() : fOrder++);
                    fieldService.createField(extensionId, fDto, accountId);
                    totalFieldsCount++;
                }
            }
        }

        // Update total fields count on extension
        DynamicFormExtension ext = extensionRepository.findById(extensionId).orElse(null);
        if (ext != null) {
            ext.setTotalFields(totalFieldsCount);
            extensionRepository.save(ext);
        }
    }

    private DynamicFormExtensionDto toSummaryDto(DynamicFormExtension e) {
        return DynamicFormExtensionDto.builder()
                .id(e.getId())
                .extensionCode(e.getExtensionCode())
                .extensionName(e.getExtensionName())
                .description(e.getDescription())
                .targetModule(e.getTargetModule())
                .targetEntity(e.getTargetEntity())
                .targetForm(e.getTargetForm())
                .extensionCategory(e.getExtensionCategory())
                .status(e.getStatus())
                .currentVersion(e.getCurrentVersion())
                .publishedVersionId(e.getPublishedVersionId())
                .totalFields(e.getTotalFields())
                .active(e.isActive())
                .accountId(e.getAccountId())
                .createdBy(e.getCreatedBy())
                .createdByName(e.getCreatedByName())
                .createdAt(e.getCreatedAt())
                .updatedBy(e.getUpdatedBy())
                .updatedByName(e.getUpdatedByName())
                .updatedAt(e.getUpdatedAt())
                .build();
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
