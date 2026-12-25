package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.core.JsonProcessingException;
import org.springframework.web.bind.annotation.CrossOrigin;
import com.fasterxml.jackson.databind.JsonMappingException;
import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.*;
import com.codewithhimanshu.demo.Entity.Company;
import com.codewithhimanshu.demo.Services.CompanyService;

@RequestMapping(value = "/Company")
@CrossOrigin("*")
@RestController
public class CompanyController {
	@Autowired
	private CompanyService Service;

	@Value("${projectPath}")
	private String projectPath;

	public final String UPLOAD_DIREC = "/Files";

	@PostMapping("")
	public Company Savedata(@RequestBody Company data) {
		Company save = Service.Savedata(data);
		return save;
	}

	@PutMapping("/{id}")
	public Company update(@RequestBody Company data, @PathVariable Integer id) {
		Company update = Service.update(data, id);
		return update;
	}

	@GetMapping("")
	public List<Company> getdetails() {
		List<Company> get = Service.getdetails();
		return get;
	}

	@GetMapping("/{id}")
	public Company getdetailsbyId(@PathVariable Integer id) {
		Company get = Service.getdetailsbyId(id);
		return get;
	}

	@DeleteMapping("/{id}")
	public void delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);

	}

}