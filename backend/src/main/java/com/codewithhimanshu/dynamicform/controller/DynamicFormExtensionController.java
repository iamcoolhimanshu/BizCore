package com.codewithhimanshu.dynamicform.controller;

import com.codewithhimanshu.dynamicform.dto.*;
import com.codewithhimanshu.dynamicform.entity.DynamicFormAudit;
import com.codewithhimanshu.dynamicform.service.DynamicFormAuditService;
import com.codewithhimanshu.dynamicform.service.DynamicFormExtensionService;
import com.codewithhimanshu.dynamicform.service.DynamicFormVersionService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dynamic-form/extensions")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
@Api(tags = "Dynamic Form Extensions", description = "Management APIs for Dynamic Form Extension definitions")
public class DynamicFormExtensionController {

    private final DynamicFormExtensionService extensionService;
    private final DynamicFormVersionService versionService;
    private final DynamicFormAuditService auditService;

    @GetMapping("/stats")
    @ApiOperation(value = "Get Dynamic Form Extension Dashboard KPIs")
    public ResponseEntity<DynamicFormDashboardStatsDto> getDashboardStats() {
        return ResponseEntity.ok(extensionService.getDashboardStats());
    }

    @PostMapping
    @ApiOperation(value = "Create a new Dynamic Form Extension")
    public ResponseEntity<DynamicFormExtensionDto> createExtension(@RequestBody DynamicFormExtensionDto dto) {
        return new ResponseEntity<>(extensionService.createExtension(dto), HttpStatus.CREATED);
    }

    @GetMapping
    @ApiOperation(value = "Get all Dynamic Form Extensions with filtering and pagination")
    public ResponseEntity<Page<DynamicFormExtensionDto>> getAllExtensions(
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "ALL") String module,
            @RequestParam(required = false, defaultValue = "ALL") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "updatedAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        PageRequest pageRequest = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(extensionService.getAllExtensions(search, module, status, pageRequest));
    }

    @GetMapping("/{id}")
    @ApiOperation(value = "Get Dynamic Form Extension by ID (including sections, fields, rules)")
    public ResponseEntity<DynamicFormExtensionDto> getExtensionById(@PathVariable Long id) {
        return ResponseEntity.ok(extensionService.getExtensionById(id));
    }

    @PutMapping("/{id}")
    @ApiOperation(value = "Update Dynamic Form Extension and layout")
    public ResponseEntity<DynamicFormExtensionDto> updateExtension(
            @PathVariable Long id, @RequestBody DynamicFormExtensionDto dto) {
        return ResponseEntity.ok(extensionService.updateExtension(id, dto));
    }

    @DeleteMapping("/{id}")
    @ApiOperation(value = "Soft delete / Archive Dynamic Form Extension")
    public ResponseEntity<Map<String, String>> deleteExtension(@PathVariable Long id) {
        extensionService.deleteExtension(id);
        return ResponseEntity.ok(Collections.singletonMap("message", "Extension ID " + id + " archived successfully."));
    }

    @PostMapping("/{id}/clone")
    @ApiOperation(value = "Clone an existing Dynamic Form Extension")
    public ResponseEntity<DynamicFormExtensionDto> cloneExtension(@PathVariable Long id) {
        return new ResponseEntity<>(extensionService.cloneExtension(id), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/validate")
    @ApiOperation(value = "Validate Dynamic Form Extension configuration before publishing")
    public ResponseEntity<DynamicFormValidationResultDto> validateExtension(@PathVariable Long id) {
        return ResponseEntity.ok(extensionService.validateExtension(id));
    }

    @PostMapping("/{id}/publish")
    @ApiOperation(value = "Publish Dynamic Form Extension and snapshot version")
    public ResponseEntity<DynamicFormExtensionDto> publishExtension(@PathVariable Long id) {
        return ResponseEntity.ok(extensionService.publishExtension(id));
    }

    @PostMapping("/{id}/unpublish")
    @ApiOperation(value = "Unpublish / Deactivate Dynamic Form Extension")
    public ResponseEntity<DynamicFormExtensionDto> unpublishExtension(@PathVariable Long id) {
        return ResponseEntity.ok(extensionService.unpublishExtension(id));
    }

    @GetMapping("/{id}/versions")
    @ApiOperation(value = "Get version history for extension")
    public ResponseEntity<List<DynamicFormVersionDto>> getVersions(@PathVariable Long id) {
        return ResponseEntity.ok(versionService.getVersions(id));
    }

    @PostMapping("/{id}/rollback/{versionId}")
    @ApiOperation(value = "Rollback extension to a previous version snapshot")
    public ResponseEntity<DynamicFormExtensionDto> rollbackVersion(@PathVariable Long id, @PathVariable Long versionId) {
        return ResponseEntity.ok(extensionService.rollbackToVersion(id, versionId));
    }

    @GetMapping("/{id}/audit")
    @ApiOperation(value = "Get audit logs for extension")
    public ResponseEntity<List<DynamicFormAudit>> getAuditLogs(@PathVariable Long id) {
        return ResponseEntity.ok(auditService.getAuditLogs(id));
    }
}
