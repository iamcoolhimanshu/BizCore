package com.codewithhimanshu.DocumentSequence.controller;

import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.codewithhimanshu.DocumentSequence.entity.DocumentSequence_t;
import com.codewithhimanshu.DocumentSequence.service.DocumentSequence_Service;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(value = "/api", produces = MediaType.APPLICATION_JSON_VALUE)
@Api(tags = { "Document Sequence" })
public class DocumentSequence_Controller {

	@Autowired
	private DocumentSequence_Service service;

	@ApiOperation(value = "Get all Document Sequences")
	@GetMapping("/document_sequence")
	public ResponseEntity<List<DocumentSequence_t>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@ApiOperation(value = "Get Document Sequence by ID")
	@GetMapping("/document_sequence/{id}")
	public ResponseEntity<DocumentSequence_t> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@ApiOperation(value = "Create Document Sequence")
	@PostMapping("/document_sequence")
	public ResponseEntity<?> create(@RequestBody DocumentSequence_t entity) {
		try {
			return ResponseEntity.status(HttpStatus.CREATED).body(service.create(entity));
		} catch (RuntimeException e) {
			java.util.Map<String, String> err = new java.util.HashMap<>();
			err.put("error", e.getMessage());
			return ResponseEntity.badRequest().body(err);
		}
	}

	@ApiOperation(value = "Update Document Sequence")
	@PutMapping("/document_sequence/{id}")
	public ResponseEntity<DocumentSequence_t> update(@PathVariable Long id, 
			                                         @RequestBody DocumentSequence_t entity) {
		return ResponseEntity.ok(service.update(id, entity));
	}

	@ApiOperation(value = "Delete Document Sequence")
	@DeleteMapping("/document_sequence/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.noContent().build();
	}

	@ApiOperation(value = "Reset sequence back to starting number")
	@PutMapping("/document_sequence/{id}/reset")
	public ResponseEntity<DocumentSequence_t> reset(@PathVariable Long id) {
		return ResponseEntity.ok(service.reset(id));
	}

	@ApiOperation(value = "Generate next formatted sequence number by code")
	@GetMapping("/document_sequence/next/{code}")
	public ResponseEntity<Map<String, String>> generateNext(@PathVariable String code) {
		String next = service.generateNext(code);
		java.util.Map<String, String> res = new java.util.HashMap<>();
		res.put("sequence_code", code);
		res.put("next_value", next);
		return ResponseEntity.ok(res);
	}
}