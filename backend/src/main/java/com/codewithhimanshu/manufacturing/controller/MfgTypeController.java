package com.codewithhimanshu.manufacturing.controller;

import com.codewithhimanshu.manufacturing.entity.MfgType;
import com.codewithhimanshu.manufacturing.service.MfgTypeService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*", maxAge = 3600)
@RequestMapping({"/token/mfg-types", "/api/mfg-types"})
@Api(tags = { "MFG Type Master" }, description = "Dynamic Manufacturing Type Master API (Discrete, Process, Project, etc.)")
public class MfgTypeController {

	@Autowired
	private MfgTypeService mfgTypeService;

	@GetMapping
	@ApiOperation(value = "List all MFG Types with optional search query")
	public ResponseEntity<List<MfgType>> getAll(@RequestParam(required = false) String search) {
		return ResponseEntity.ok(mfgTypeService.getAllMfgTypes(search));
	}

	@GetMapping("/active")
	@ApiOperation(value = "List only active MFG Types for organisation dropdowns")
	public ResponseEntity<List<MfgType>> getActive() {
		return ResponseEntity.ok(mfgTypeService.getActiveMfgTypes());
	}

	@GetMapping("/{id}")
	@ApiOperation(value = "Get MFG Type by ID")
	public ResponseEntity<MfgType> getById(@PathVariable Long id) {
		return ResponseEntity.ok(mfgTypeService.getMfgTypeById(id));
	}

	@PostMapping
	@ApiOperation(value = "Create new MFG Type")
	public ResponseEntity<?> create(@RequestBody MfgType mfgType) {
		try {
			MfgType created = mfgTypeService.createMfgType(mfgType);
			return new ResponseEntity<>(created, HttpStatus.CREATED);
		} catch (IllegalArgumentException e) {
			Map<String, String> err = new HashMap<>();
			err.put("error", e.getMessage());
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
		} catch (Exception e) {
			Map<String, String> err = new HashMap<>();
			err.put("error", "Failed to create MFG Type: " + e.getMessage());
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err);
		}
	}

	@PutMapping("/{id}")
	@ApiOperation(value = "Update existing MFG Type")
	public ResponseEntity<?> update(@PathVariable Long id, @RequestBody MfgType mfgType) {
		try {
			MfgType updated = mfgTypeService.updateMfgType(id, mfgType);
			return ResponseEntity.ok(updated);
		} catch (IllegalArgumentException e) {
			Map<String, String> err = new HashMap<>();
			err.put("error", e.getMessage());
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
		} catch (Exception e) {
			Map<String, String> err = new HashMap<>();
			err.put("error", "Failed to update MFG Type: " + e.getMessage());
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err);
		}
	}

	@PatchMapping("/{id}/status")
	@ApiOperation(value = "Toggle Active / Inactive status of MFG Type")
	public ResponseEntity<?> toggleStatus(@PathVariable Long id) {
		try {
			MfgType toggled = mfgTypeService.toggleStatus(id);
			return ResponseEntity.ok(toggled);
		} catch (Exception e) {
			Map<String, String> err = new HashMap<>();
			err.put("error", e.getMessage());
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
		}
	}

	@DeleteMapping("/{id}")
	@ApiOperation(value = "Delete MFG Type (blocked if in use by an organisation)")
	public ResponseEntity<?> delete(@PathVariable Long id) {
		try {
			mfgTypeService.deleteMfgType(id);
			Map<String, String> res = new HashMap<>();
			res.put("message", "MFG Type deleted successfully");
			return ResponseEntity.ok(res);
		} catch (IllegalStateException e) {
			Map<String, String> err = new HashMap<>();
			err.put("error", e.getMessage());
			return ResponseEntity.status(HttpStatus.CONFLICT).body(err);
		} catch (Exception e) {
			Map<String, String> err = new HashMap<>();
			err.put("error", e.getMessage());
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
		}
	}
}
