package com.codewithhimanshu.formextension.service;

import com.codewithhimanshu.formextension.dto.*;
import com.codewithhimanshu.formextension.entity.*;
import com.codewithhimanshu.formextension.repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class FormExtensionService {

	private final ExtensionFieldMasterRepository fieldRepo;
	private final ExtensionFormLayoutRepository layoutRepo;
	private final ExtensionFieldValidationRepository validationRepo;
	private final ExtensionDropdownMasterRepository dropdownRepo;
	private final ExtensionFieldVisibilityRepository visibilityRepo;
	private final ExtensionDataValueRepository dataValueRepo;
	private final ExtensionAuditLogRepository auditRepo;
	private final AppUserServiceImpl appUserService;

	private Long currentAccountId() {
		return appUserService.getLoggedInUserAccountId();
	}

	private String currentUser() {
		try {
			return appUserService.getLoggedInUser().getUsername();
		} catch (Exception e) {
			return "System";
		}
	}

	@Transactional
	public FieldDefinitionResponse createField(FieldDefinitionRequest req) {
		Long accountId = currentAccountId();

		fieldRepo.findByModuleNameAndFieldKeyAndAccountId(req.getModuleName(), req.getFieldKey(), accountId)
				.ifPresent(f -> {
					throw new IllegalArgumentException(
							"Field key '" + req.getFieldKey() + "' already exists in module " + req.getModuleName());
				});

		ExtensionFieldMaster field = ExtensionFieldMaster.builder().moduleName(req.getModuleName().toUpperCase())
				.fieldKey(req.getFieldKey()).fieldLabel(req.getFieldLabel()).fieldType(req.getFieldType())
				.sectionName(req.getSectionName()).sortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0)
				.required(req.isRequired()).placeholder(req.getPlaceholder()).defaultValue(req.getDefaultValue())
				.dropdownMasterCode(req.getDropdownMasterCode()).active(true).accountId(accountId).build();

		field = fieldRepo.save(field);
		log.info("Created field '{}' for module '{}', account {}", field.getFieldKey(), field.getModuleName(),
				accountId);

		if (req.getValidations() != null && !req.getValidations().isEmpty()) {
			saveValidations(field.getId(), req.getValidations(), accountId);
		}

		return toFieldResponse(field, accountId);
	}

	@Transactional
	public FieldDefinitionResponse updateField(Long fieldId, FieldDefinitionRequest req) {
		Long accountId = currentAccountId();
		ExtensionFieldMaster field = fieldRepo.findById(fieldId)
				.orElseThrow(() -> new NoSuchElementException("Field not found: " + fieldId));

		field.setFieldLabel(req.getFieldLabel());
		field.setFieldType(req.getFieldType());
		field.setSectionName(req.getSectionName());
		field.setSortOrder(req.getSortOrder() != null ? req.getSortOrder() : field.getSortOrder());
		field.setRequired(req.isRequired());
		field.setPlaceholder(req.getPlaceholder());
		field.setDefaultValue(req.getDefaultValue());
		field.setDropdownMasterCode(req.getDropdownMasterCode());

		field = fieldRepo.save(field);

		if (req.getValidations() != null) {
			validationRepo.findByFieldMasterIdAndActive(fieldId, true).forEach(v -> {
				v.setActive(false);
				validationRepo.save(v);
			});
			saveValidations(fieldId, req.getValidations(), accountId);
		}

		return toFieldResponse(field, accountId);
	}

	@Transactional
	public void deleteField(Long fieldId) {
		ExtensionFieldMaster field = fieldRepo.findById(fieldId)
				.orElseThrow(() -> new NoSuchElementException("Field not found: " + fieldId));
		field.setActive(false);
		fieldRepo.save(field);
	}

	public List<FieldDefinitionResponse> getFieldsByModule(String moduleName) {
		Long accountId = currentAccountId();
		List<ExtensionFieldMaster> fields = fieldRepo
				.findByModuleNameAndAccountIdAndActiveOrderBySortOrderAsc(moduleName.toUpperCase(), accountId, true);
		return fields.stream().map(f -> toFieldResponse(f, accountId)).collect(Collectors.toList());
	}

	@Transactional
	public ExtensionFormLayout saveLayout(LayoutSaveRequest req) {
		Long accountId = currentAccountId();
		ExtensionFormLayout layout = ExtensionFormLayout.builder().moduleName(req.getModuleName().toUpperCase())
				.sectionName(req.getSectionName()).tabName(req.getTabName())
				.sortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0)
				.columns(req.getColumns() != null ? req.getColumns() : 2).iconName(req.getIconName()).active(true)
				.accountId(accountId).build();
		return layoutRepo.save(layout);
	}

	@Transactional
	public ExtensionFormLayout updateLayout(Long layoutId, LayoutSaveRequest req) {
		ExtensionFormLayout layout = layoutRepo.findById(layoutId)
				.orElseThrow(() -> new NoSuchElementException("Layout not found: " + layoutId));
		layout.setSectionName(req.getSectionName());
		layout.setTabName(req.getTabName());
		layout.setSortOrder(req.getSortOrder() != null ? req.getSortOrder() : layout.getSortOrder());
		layout.setColumns(req.getColumns() != null ? req.getColumns() : layout.getColumns());
		layout.setIconName(req.getIconName());
		return layoutRepo.save(layout);
	}

	public List<ExtensionFormLayout> getLayout(String moduleName) {
		Long accountId = currentAccountId();
		return layoutRepo.findByModuleNameAndAccountIdAndActiveOrderBySortOrderAsc(moduleName.toUpperCase(), accountId,
				true);
	}

	public FormMetaResponse getFormMeta(String moduleName) {
		Long accountId = currentAccountId();
		String mod = moduleName.toUpperCase();

		// All active fields ordered by sortOrder
		List<FieldDefinitionResponse> allFields = fieldRepo
				.findByModuleNameAndAccountIdAndActiveOrderBySortOrderAsc(mod, accountId, true).stream()
				.map(f -> toFieldResponse(f, accountId)).collect(Collectors.toList());

		List<ExtensionFormLayout> layouts = layoutRepo.findByModuleNameAndAccountIdAndActiveOrderBySortOrderAsc(mod,
				accountId, true);

		Map<String, List<FieldDefinitionResponse>> fieldsBySection = allFields.stream()
				.collect(Collectors.groupingBy(f -> f.getSectionName() != null ? f.getSectionName() : "__default__",
						LinkedHashMap::new, Collectors.toList()));

		List<SectionDto> sections = layouts.stream().map(layout -> {
			List<FieldDefinitionResponse> sectionFields = fieldsBySection.getOrDefault(layout.getSectionName(),
					Collections.emptyList());
			return SectionDto.builder().id(layout.getId()).sectionName(layout.getSectionName())
					.tabName(layout.getTabName()).sortOrder(layout.getSortOrder()).columns(layout.getColumns())
					.iconName(layout.getIconName()).fields(sectionFields).build();
		}).collect(Collectors.toList());

		Set<String> layoutSectionNames = layouts.stream().map(ExtensionFormLayout::getSectionName)
				.collect(Collectors.toSet());
		fieldsBySection.forEach((sectionName, fields) -> {
			if (!layoutSectionNames.contains(sectionName) && !"__default__".equals(sectionName)) {
				sections.add(
						SectionDto.builder().sectionName(sectionName).columns(2).sortOrder(999).fields(fields).build());
			}
		});

		List<ExtensionFieldVisibility> visRules = visibilityRepo.findByModuleNameAndAccountIdAndActive(mod, accountId,
				true);
		Map<String, List<VisibilityRuleDto>> visMap = visRules.stream()
				.collect(Collectors.groupingBy(ExtensionFieldVisibility::getTargetFieldKey,
						Collectors.mapping(
								v -> VisibilityRuleDto.builder().id(v.getId()).targetFieldKey(v.getTargetFieldKey())
										.triggerFieldKey(v.getTriggerFieldKey()).operator(v.getOperator())
										.triggerValue(v.getTriggerValue()).action(v.getAction()).build(),
								Collectors.toList())));

		return FormMetaResponse.builder().moduleName(mod).sections(sections).visibilityRules(visMap).build();
	}

	@Transactional
	public Map<String, String> saveExtensionData(ExtensionDataSaveRequest req) {
		Long accountId = currentAccountId();
		String mod = req.getModuleName().toUpperCase();
		Long recordId = req.getRecordId();
		String user = currentUser();

		validateFieldValues(mod, req.getFieldValues(), accountId);

		Map<String, String> result = new LinkedHashMap<>();
		for (Map.Entry<String, String> entry : req.getFieldValues().entrySet()) {
			String key = entry.getKey();
			String value = entry.getValue();

			Optional<ExtensionDataValue> existing = dataValueRepo
					.findByModuleNameAndRecordIdAndFieldKeyAndAccountId(mod, recordId, key, accountId);

			if (existing.isPresent()) {
				ExtensionDataValue dv = existing.get();
				String oldValue = dv.getFieldValue();
				dv.setFieldValue(value);
				dataValueRepo.save(dv);

				if (!Objects.equals(oldValue, value)) {
					auditRepo.save(ExtensionAuditLog.builder().moduleName(mod).recordId(recordId).fieldKey(key)
							.oldValue(oldValue).newValue(value).actionType("UPDATE").performedBy(user)
							.accountId(accountId).build());
				}
			} else {
				dataValueRepo.save(ExtensionDataValue.builder().moduleName(mod).recordId(recordId).fieldKey(key)
						.fieldValue(value).accountId(accountId).build());

				auditRepo.save(
						ExtensionAuditLog.builder().moduleName(mod).recordId(recordId).fieldKey(key).oldValue(null)
								.newValue(value).actionType("CREATE").performedBy(user).accountId(accountId).build());
			}
			result.put(key, value);
		}

		log.info("Saved {} dynamic field(s) for {}/{} (account {})", result.size(), mod, recordId, accountId);
		return result;
	}

	public Map<String, String> getExtensionData(String moduleName, Long recordId) {
		Long accountId = currentAccountId();
		List<ExtensionDataValue> values = dataValueRepo
				.findByModuleNameAndRecordIdAndAccountId(moduleName.toUpperCase(), recordId, accountId);
		Map<String, String> result = new LinkedHashMap<>();
		values.forEach(v -> result.put(v.getFieldKey(), v.getFieldValue()));
		return result;
	}

	@Transactional
	public void deleteExtensionData(String moduleName, Long recordId) {
		Long accountId = currentAccountId();
		dataValueRepo.deleteAllForRecord(moduleName.toUpperCase(), recordId, accountId);
	}

	@Transactional
	public List<ExtensionDropdownMaster> saveDropdownOptions(String masterCode, List<DropdownOptionDto> options) {
		Long accountId = currentAccountId();

		dropdownRepo.deleteByMasterCodeAndAccountId(masterCode.toUpperCase(), accountId);
		List<ExtensionDropdownMaster> saved = new ArrayList<>();
		for (int i = 0; i < options.size(); i++) {
			DropdownOptionDto opt = options.get(i);
			saved.add(dropdownRepo.save(ExtensionDropdownMaster.builder().masterCode(masterCode.toUpperCase())
					.optionValue(opt.getOptionValue())
					.optionLabel(opt.getOptionLabel() != null ? opt.getOptionLabel() : opt.getOptionValue())
					.sortOrder(opt.getSortOrder() != null ? opt.getSortOrder() : i).active(true).accountId(accountId)
					.build()));
		}
		return saved;
	}

	public List<DropdownOptionDto> getDropdownOptions(String masterCode) {
		Long accountId = currentAccountId();
		List<ExtensionDropdownMaster> items = dropdownRepo
				.findByMasterCodeAndAccountIdAndActiveOrderBySortOrderAsc(masterCode.toUpperCase(), accountId, true);

		if (items.isEmpty()) {
			items = dropdownRepo.findByMasterCodeAndActiveOrderBySortOrderAsc(masterCode.toUpperCase(), true);
		}
		return items.stream()
				.map(d -> DropdownOptionDto.builder().id(d.getId()).optionValue(d.getOptionValue())
						.optionLabel(d.getOptionLabel()).sortOrder(d.getSortOrder()).build())
				.collect(Collectors.toList());
	}

	@Transactional
	public ExtensionFieldVisibility saveVisibilityRule(ExtensionFieldVisibility rule) {
		rule.setAccountId(currentAccountId());
		rule.setActive(true);
		return visibilityRepo.save(rule);
	}

	public List<VisibilityRuleDto> getVisibilityRules(String moduleName) {
		Long accountId = currentAccountId();
		return visibilityRepo.findByModuleNameAndAccountIdAndActive(moduleName.toUpperCase(), accountId, true).stream()
				.map(v -> VisibilityRuleDto.builder().id(v.getId()).targetFieldKey(v.getTargetFieldKey())
						.triggerFieldKey(v.getTriggerFieldKey()).operator(v.getOperator())
						.triggerValue(v.getTriggerValue()).action(v.getAction()).build())
				.collect(Collectors.toList());
	}

	public List<ExtensionAuditLog> getAuditLog(String moduleName, Long recordId) {
		Long accountId = currentAccountId();
		return auditRepo.findByModuleNameAndRecordIdAndAccountIdOrderByCreatedAtDesc(moduleName.toUpperCase(), recordId,
				accountId);
	}

	public void validateFieldValues(String moduleName, Map<String, String> fieldValues, Long accountId) {
		if (fieldValues == null || fieldValues.isEmpty())
			return;

		List<ExtensionFieldMaster> fields = fieldRepo
				.findByModuleNameAndAccountIdAndActiveOrderBySortOrderAsc(moduleName.toUpperCase(), accountId, true);
		Map<String, ExtensionFieldMaster> fieldMap = fields.stream()
				.collect(Collectors.toMap(ExtensionFieldMaster::getFieldKey, f -> f));

		List<Long> fieldIds = fields.stream().map(ExtensionFieldMaster::getId).collect(Collectors.toList());
		Map<Long, List<ExtensionFieldValidation>> validationMap = new HashMap<>();
		if (!fieldIds.isEmpty()) {
			validationRepo.findByFieldMasterIdIn(fieldIds)
					.forEach(v -> validationMap.computeIfAbsent(v.getFieldMasterId(), k -> new ArrayList<>()).add(v));
		}

		List<String> errors = new ArrayList<>();

		for (ExtensionFieldMaster field : fields) {
			if (field.isRequired()) {
				String val = fieldValues.get(field.getFieldKey());
				if (val == null || val.isBlank()) {
					errors.add(field.getFieldLabel() + " is required.");
				}
			}
		}

		for (Map.Entry<String, String> entry : fieldValues.entrySet()) {
			String key = entry.getKey();
			String value = entry.getValue();
			ExtensionFieldMaster field = fieldMap.get(key);
			if (field == null)
				continue;

			List<ExtensionFieldValidation> rules = validationMap.getOrDefault(field.getId(), Collections.emptyList());
			for (ExtensionFieldValidation rule : rules) {
				if (!rule.isActive())
					continue;
				String err = applyValidationRule(rule, field.getFieldLabel(), value);
				if (err != null)
					errors.add(err);
			}
		}

		if (!errors.isEmpty()) {
			throw new IllegalArgumentException(String.join("; ", errors));
		}
	}

	private String applyValidationRule(ExtensionFieldValidation rule, String label, String value) {
		if (value == null)
			value = "";
		switch (rule.getValidationType().toUpperCase()) {
		case "REQUIRED":
			if (value.isBlank())
				return rule.getErrorMessage() != null ? rule.getErrorMessage() : label + " is required.";
			break;
		case "MIN_LENGTH":
			int minLen = Integer.parseInt(rule.getValidationValue());
			if (value.length() < minLen)
				return rule.getErrorMessage() != null ? rule.getErrorMessage()
						: label + " must be at least " + minLen + " characters.";
			break;
		case "MAX_LENGTH":
			int maxLen = Integer.parseInt(rule.getValidationValue());
			if (value.length() > maxLen)
				return rule.getErrorMessage() != null ? rule.getErrorMessage()
						: label + " must not exceed " + maxLen + " characters.";
			break;
		case "REGEX":
			if (!value.isBlank() && !value.matches(rule.getValidationValue()))
				return rule.getErrorMessage() != null ? rule.getErrorMessage() : label + " has an invalid format.";
			break;
		case "MIN_VALUE":
			try {
				double min = Double.parseDouble(rule.getValidationValue());
				double val = Double.parseDouble(value);
				if (val < min)
					return rule.getErrorMessage() != null ? rule.getErrorMessage()
							: label + " must be at least " + min + ".";
			} catch (NumberFormatException ignored) {
			}
			break;
		case "MAX_VALUE":
			try {
				double max = Double.parseDouble(rule.getValidationValue());
				double val = Double.parseDouble(value);
				if (val > max)
					return rule.getErrorMessage() != null ? rule.getErrorMessage()
							: label + " must not exceed " + max + ".";
			} catch (NumberFormatException ignored) {
			}
			break;
		case "EMAIL_FORMAT":
			if (!value.isBlank() && !value.matches("^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$"))
				return rule.getErrorMessage() != null ? rule.getErrorMessage()
						: label + " must be a valid email address.";
			break;
		case "PHONE_FORMAT":
			if (!value.isBlank() && !value.matches("^[+]?[0-9\\s\\-().]{7,20}$"))
				return rule.getErrorMessage() != null ? rule.getErrorMessage()
						: label + " must be a valid phone number.";
			break;
		}
		return null;
	}

	private void saveValidations(Long fieldId, List<ValidationRuleRequest> rules, Long accountId) {
		for (ValidationRuleRequest r : rules) {
			validationRepo.save(ExtensionFieldValidation.builder().fieldMasterId(fieldId)
					.validationType(r.getValidationType()).validationValue(r.getValidationValue())
					.errorMessage(r.getErrorMessage()).active(true).accountId(accountId).build());
		}
	}

	private FieldDefinitionResponse toFieldResponse(ExtensionFieldMaster f, Long accountId) {
		// Load validations
		List<ValidationRuleDto> validations = validationRepo.findByFieldMasterIdAndActive(f.getId(), true).stream()
				.map(v -> ValidationRuleDto.builder().id(v.getId()).validationType(v.getValidationType())
						.validationValue(v.getValidationValue()).errorMessage(v.getErrorMessage()).build())
				.collect(Collectors.toList());

		// Load dropdown options if applicable
		List<DropdownOptionDto> options = Collections.emptyList();
		if (f.getDropdownMasterCode() != null && !f.getDropdownMasterCode().isBlank()) {
			options = getDropdownOptions(f.getDropdownMasterCode());
		}

		return FieldDefinitionResponse.builder().id(f.getId()).moduleName(f.getModuleName()).fieldKey(f.getFieldKey())
				.fieldLabel(f.getFieldLabel()).fieldType(f.getFieldType()).sectionName(f.getSectionName())
				.sortOrder(f.getSortOrder()).required(f.isRequired()).active(f.isActive())
				.placeholder(f.getPlaceholder()).defaultValue(f.getDefaultValue())
				.dropdownMasterCode(f.getDropdownMasterCode()).validations(validations).dropdownOptions(options)
				.createdAt(f.getCreatedAt()).updatedAt(f.getUpdatedAt()).build();
	}
}
