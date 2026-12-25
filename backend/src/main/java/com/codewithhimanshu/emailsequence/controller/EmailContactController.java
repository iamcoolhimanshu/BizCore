package com.codewithhimanshu.emailsequence.controller;

import com.codewithhimanshu.emailsequence.entity.EmailContact;
import com.codewithhimanshu.emailsequence.service.EmailContactService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/EmailContact")
@CrossOrigin("*")
public class EmailContactController {

	@Autowired
	private EmailContactService service;

	@PostMapping("")
	public EmailContact save(@RequestBody EmailContact data) {
		return service.save(data);
	}

	@PutMapping("/{id}")
	public EmailContact update(@RequestBody EmailContact data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	@GetMapping("")
	public List<EmailContact> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public EmailContact getById(@PathVariable Integer id) {
		return service.getById(id);
	}

	@GetMapping("/by-list/{listId}")
	public List<EmailContact> getByListId(@PathVariable String listId) {
		return service.getByListId(listId);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.delete(id);
	}
}
