package com.codewithhimanshu.ApiGateway.controller;

import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.codewithhimanshu.ApiGateway.entity.ApiGateway_t;
import com.codewithhimanshu.ApiGateway.service.ApiGateway_Service;

import java.util.List;

@RestController
@RequestMapping(value = "/api", produces = MediaType.APPLICATION_JSON_VALUE)
@Api(tags = { "API Gateway" })
public class ApiGateway_Controller {

	@Autowired
	private ApiGateway_Service service;

	@ApiOperation(value = "Get all API Gateways")
	@GetMapping("/api_gateway")
	public ResponseEntity<List<ApiGateway_t>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@ApiOperation(value = "Get API Gateway by ID")
	@GetMapping("/api_gateway/{id}")
	public ResponseEntity<ApiGateway_t> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@ApiOperation(value = "Create API Gateway")
	@PostMapping("/api_gateway")
	public ResponseEntity<ApiGateway_t> create(@RequestBody ApiGateway_t entity) {
		return ResponseEntity.status(HttpStatus.CREATED).body(service.create(entity));
	}

	@ApiOperation(value = "Update API Gateway")
	@PutMapping("/api_gateway/{id}")
	public ResponseEntity<ApiGateway_t> update(@PathVariable Long id, @RequestBody ApiGateway_t entity) {
		return ResponseEntity.ok(service.update(id, entity));
	}

	@ApiOperation(value = "Delete API Gateway")
	@DeleteMapping("/api_gateway/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.noContent().build();
	}

	@ApiOperation(value = "Get Active API Gateways")
	@GetMapping("/api_gateway/active")
	public ResponseEntity<List<ApiGateway_t>> getActive() {
		return ResponseEntity.ok(service.getActive());
	}
}
