package com.codewithhimanshu.dynamicform.controller;

import com.codewithhimanshu.dynamicform.dto.DynamicFormRuntimeSchemaDto;
import com.codewithhimanshu.dynamicform.service.DynamicFormRuntimeService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/dynamic-form/runtime")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
@Api(tags = "Dynamic Form Runtime", description = "Runtime Schema & Value Execution APIs for Existing Forms")
public class DynamicFormRuntimeController {

    private final DynamicFormRuntimeService runtimeService;

    @GetMapping("/{module}/{entity}")
    @ApiOperation(value = "Get published dynamic form schema for an entity (create mode)")
    public ResponseEntity<DynamicFormRuntimeSchemaDto> getRuntimeSchema(
            @PathVariable String module, @PathVariable String entity) {
        DynamicFormRuntimeSchemaDto schema = runtimeService.getRuntimeSchema(module, entity, null);
        return schema != null ? ResponseEntity.ok(schema) : ResponseEntity.noContent().build();
    }

    @GetMapping("/{module}/{entity}/{recordId}")
    @ApiOperation(value = "Get published dynamic form schema and existing record values (edit / view mode)")
    public ResponseEntity<DynamicFormRuntimeSchemaDto> getRuntimeSchemaWithValues(
            @PathVariable String module, @PathVariable String entity, @PathVariable String recordId) {
        DynamicFormRuntimeSchemaDto schema = runtimeService.getRuntimeSchema(module, entity, recordId);
        return schema != null ? ResponseEntity.ok(schema) : ResponseEntity.noContent().build();
    }

    @PostMapping("/{module}/{entity}/{recordId}/values")
    @ApiOperation(value = "Persist dynamic field values for a business record")
    public ResponseEntity<Map<String, Object>> saveRuntimeValues(
            @PathVariable String module, @PathVariable String entity,
            @PathVariable String recordId, @RequestBody Map<String, Object> values) {
        return ResponseEntity.ok(runtimeService.saveRuntimeValues(module, entity, recordId, values));
    }

    @PutMapping("/{module}/{entity}/{recordId}/values")
    @ApiOperation(value = "Update dynamic field values for a business record")
    public ResponseEntity<Map<String, Object>> updateRuntimeValues(
            @PathVariable String module, @PathVariable String entity,
            @PathVariable String recordId, @RequestBody Map<String, Object> values) {
        return ResponseEntity.ok(runtimeService.saveRuntimeValues(module, entity, recordId, values));
    }

    @DeleteMapping("/{module}/{entity}/{recordId}/values")
    @ApiOperation(value = "Delete all dynamic field values for a business record")
    public ResponseEntity<Map<String, String>> deleteRuntimeValues(
            @PathVariable String module, @PathVariable String entity, @PathVariable String recordId) {
        runtimeService.deleteRuntimeValues(module, entity, recordId);
        return ResponseEntity.ok(Collections.singletonMap("message", "Dynamic values for record " + recordId + " deleted."));
    }
}
