package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.PublicFormKey;
import com.codewithhimanshu.leadscraping.service.PublicFormKeyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/form-keys")
@CrossOrigin("*")
public class PublicFormKeyController {

	@Autowired
	private PublicFormKeyService service;

	@GetMapping("/getAll")
	public List<PublicFormKey> getAll() {
		return service.getAllForCurrentOrg();
	}

	@PostMapping("/add")
	public ResponseEntity<?> create(@RequestBody Map<String, String> body) {
		PublicFormKey key = service.create(body.get("label"), body.get("allowedOrigins"), body.get("leadSourceCode"));
		return ResponseEntity.ok(key);
	}

	@PutMapping("/{id}/revoke")
	public ResponseEntity<?> revoke(@PathVariable Long id) {
		return ResponseEntity.ok(service.revoke(id));
	}

	@PutMapping("/{id}/reactivate")
	public ResponseEntity<?> reactivate(@PathVariable Long id) {
		return ResponseEntity.ok(service.reactivate(id));
	}
}