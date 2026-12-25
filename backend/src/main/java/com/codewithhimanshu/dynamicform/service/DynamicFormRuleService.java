package com.codewithhimanshu.dynamicform.service;

import com.codewithhimanshu.dynamicform.dto.DynamicFormRuleDto;
import com.codewithhimanshu.dynamicform.entity.DynamicFormRule;
import com.codewithhimanshu.dynamicform.repository.DynamicFormRuleRepository;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DynamicFormRuleService {

    private final DynamicFormRuleRepository ruleRepository;

    public List<DynamicFormRuleDto> getRulesByExtension(Long extensionId) {
        return ruleRepository.findByExtensionIdAndActiveTrueOrderByRuleOrderAsc(extensionId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public DynamicFormRuleDto createRule(Long extensionId, DynamicFormRuleDto dto, Long accountId) {
        DynamicFormRule entity = DynamicFormRule.builder()
                .extensionId(extensionId)
                .ruleName(dto.getRuleName() != null ? dto.getRuleName().trim() : "Conditional Rule")
                .ruleOrder(dto.getRuleOrder() != null ? dto.getRuleOrder() : 0)
                .logicalOperator(dto.getLogicalOperator() != null ? dto.getLogicalOperator().trim().toUpperCase() : "AND")
                .conditionsJson(dto.getConditionsJson() != null ? dto.getConditionsJson() : "[]")
                .actionsJson(dto.getActionsJson() != null ? dto.getActionsJson() : "[]")
                .active(true)
                .accountId(accountId != null ? accountId : 1L)
                .build();

        return toDto(ruleRepository.save(entity));
    }

    public DynamicFormRuleDto updateRule(Long id, DynamicFormRuleDto dto) {
        DynamicFormRule entity = ruleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic form rule with ID " + id + " not found"));

        if (dto.getRuleName() != null) entity.setRuleName(dto.getRuleName().trim());
        if (dto.getRuleOrder() != null) entity.setRuleOrder(dto.getRuleOrder());
        if (dto.getLogicalOperator() != null) entity.setLogicalOperator(dto.getLogicalOperator().trim().toUpperCase());
        if (dto.getConditionsJson() != null) entity.setConditionsJson(dto.getConditionsJson());
        if (dto.getActionsJson() != null) entity.setActionsJson(dto.getActionsJson());

        return toDto(ruleRepository.save(entity));
    }

    public void deleteRule(Long id) {
        DynamicFormRule entity = ruleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dynamic form rule with ID " + id + " not found"));
        entity.setActive(false);
        ruleRepository.save(entity);
    }

    public DynamicFormRuleDto toDto(DynamicFormRule r) {
        return DynamicFormRuleDto.builder()
                .id(r.getId())
                .extensionId(r.getExtensionId())
                .ruleName(r.getRuleName())
                .ruleOrder(r.getRuleOrder())
                .logicalOperator(r.getLogicalOperator())
                .conditionsJson(r.getConditionsJson())
                .actionsJson(r.getActionsJson())
                .active(r.isActive())
                .build();
    }
}
