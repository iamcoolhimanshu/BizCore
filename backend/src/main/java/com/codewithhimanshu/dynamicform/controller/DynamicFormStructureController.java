package com.codewithhimanshu.dynamicform.controller;

import com.codewithhimanshu.dynamicform.dto.DynamicFormFieldDto;
import com.codewithhimanshu.dynamicform.dto.DynamicFormRuleDto;
import com.codewithhimanshu.dynamicform.dto.DynamicFormSectionDto;
import com.codewithhimanshu.dynamicform.service.DynamicFormFieldService;
import com.codewithhimanshu.dynamicform.service.DynamicFormRuleService;
import com.codewithhimanshu.dynamicform.service.DynamicFormSectionService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dynamic-form")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
@Api(tags = "Dynamic Form Structure", description = "Sections, Fields and Rules CRUD APIs")
public class DynamicFormStructureController {

    private final DynamicFormSectionService sectionService;
    private final DynamicFormFieldService fieldService;
    private final DynamicFormRuleService ruleService;

    // ── Sections ──
    @GetMapping("/extensions/{extensionId}/sections")
    @ApiOperation(value = "Get sections for an extension")
    public ResponseEntity<List<DynamicFormSectionDto>> getSections(@PathVariable Long extensionId) {
        return ResponseEntity.ok(sectionService.getSectionsByExtension(extensionId));
    }

    @PostMapping("/extensions/{extensionId}/sections")
    @ApiOperation(value = "Create a section for an extension")
    public ResponseEntity<DynamicFormSectionDto> createSection(
            @PathVariable Long extensionId, @RequestBody DynamicFormSectionDto dto) {
        return new ResponseEntity<>(sectionService.createSection(extensionId, dto, 1L), HttpStatus.CREATED);
    }

    @PutMapping("/sections/{id}")
    @ApiOperation(value = "Update a section")
    public ResponseEntity<DynamicFormSectionDto> updateSection(
            @PathVariable Long id, @RequestBody DynamicFormSectionDto dto) {
        return ResponseEntity.ok(sectionService.updateSection(id, dto));
    }

    @DeleteMapping("/sections/{id}")
    @ApiOperation(value = "Delete a section")
    public ResponseEntity<Map<String, String>> deleteSection(@PathVariable Long id) {
        sectionService.deleteSection(id);
        return ResponseEntity.ok(Collections.singletonMap("message", "Section " + id + " deleted"));
    }

    // ── Fields ──
    @GetMapping("/extensions/{extensionId}/fields")
    @ApiOperation(value = "Get fields for an extension")
    public ResponseEntity<List<DynamicFormFieldDto>> getFields(@PathVariable Long extensionId) {
        return ResponseEntity.ok(fieldService.getFieldsByExtension(extensionId));
    }

    @PostMapping("/extensions/{extensionId}/fields")
    @ApiOperation(value = "Create a field for an extension")
    public ResponseEntity<DynamicFormFieldDto> createField(
            @PathVariable Long extensionId, @RequestBody DynamicFormFieldDto dto) {
        return new ResponseEntity<>(fieldService.createField(extensionId, dto, 1L), HttpStatus.CREATED);
    }

    @PutMapping("/fields/{id}")
    @ApiOperation(value = "Update a field")
    public ResponseEntity<DynamicFormFieldDto> updateField(
            @PathVariable Long id, @RequestBody DynamicFormFieldDto dto) {
        return ResponseEntity.ok(fieldService.updateField(id, dto));
    }

    @DeleteMapping("/fields/{id}")
    @ApiOperation(value = "Delete a field")
    public ResponseEntity<Map<String, String>> deleteField(@PathVariable Long id) {
        fieldService.deleteField(id);
        return ResponseEntity.ok(Collections.singletonMap("message", "Field " + id + " deleted"));
    }

    // ── Rules ──
    @GetMapping("/extensions/{extensionId}/rules")
    @ApiOperation(value = "Get rules for an extension")
    public ResponseEntity<List<DynamicFormRuleDto>> getRules(@PathVariable Long extensionId) {
        return ResponseEntity.ok(ruleService.getRulesByExtension(extensionId));
    }

    @PostMapping("/extensions/{extensionId}/rules")
    @ApiOperation(value = "Create a rule for an extension")
    public ResponseEntity<DynamicFormRuleDto> createRule(
            @PathVariable Long extensionId, @RequestBody DynamicFormRuleDto dto) {
        return new ResponseEntity<>(ruleService.createRule(extensionId, dto, 1L), HttpStatus.CREATED);
    }

    @PutMapping("/rules/{id}")
    @ApiOperation(value = "Update a rule")
    public ResponseEntity<DynamicFormRuleDto> updateRule(
            @PathVariable Long id, @RequestBody DynamicFormRuleDto dto) {
        return ResponseEntity.ok(ruleService.updateRule(id, dto));
    }

    @DeleteMapping("/rules/{id}")
    @ApiOperation(value = "Delete a rule")
    public ResponseEntity<Map<String, String>> deleteRule(@PathVariable Long id) {
        ruleService.deleteRule(id);
        return ResponseEntity.ok(Collections.singletonMap("message", "Rule " + id + " deleted"));
    }
}
