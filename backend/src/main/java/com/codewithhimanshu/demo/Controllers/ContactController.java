package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.Contact;
import com.codewithhimanshu.demo.Entity.ContactManagementType;
import com.codewithhimanshu.demo.Services.ContactService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping(value = "/Contact")
@CrossOrigin("*")
@RestController
public class ContactController {

	@Autowired
	private ContactService Service;

	@Value("${projectPath}")
	private String projectPath;

	public final String UPLOAD_DIREC = "/Files";

	@PostMapping("")
	public Contact Savedata(@RequestBody Contact data) {
		Contact save = Service.Savedata(data);
		return save;
	}

	@PutMapping("/{id}")
	public Contact update(@RequestBody Contact data, @PathVariable Integer id) {
		return Service.update(data, id);
	}

	@GetMapping("")
	public List<Contact> getdetails() {
		return Service.getdetails();
	}

	@GetMapping("/{id}")
	public Contact getdetailsbyId(@PathVariable Integer id) {
		return Service.getdetailsbyId(id);
	}

	@DeleteMapping("/{id}")
	public void delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);
	}

	@GetMapping("/management-types")
	public List<ContactManagementType> getManagementTypes() {
		return Service.getActiveManagementTypes();
	}
}