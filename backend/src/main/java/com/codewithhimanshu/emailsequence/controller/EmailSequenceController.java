package com.codewithhimanshu.emailsequence.controller;

import com.codewithhimanshu.emailsequence.entity.EmailSequence;
import com.codewithhimanshu.emailsequence.service.EmailSequenceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/EmailSequence")
@CrossOrigin("*")
public class EmailSequenceController {

	@Autowired
	private EmailSequenceService service;

	@PostMapping("")
	public EmailSequence save(@RequestBody EmailSequence data) {
		return service.save(data);
	}

	@PutMapping("/{id}")
	public EmailSequence update(@RequestBody EmailSequence data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	@GetMapping("")
	public List<EmailSequence> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public EmailSequence getById(@PathVariable Integer id) {
		return service.getById(id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.delete(id);
	}
}
