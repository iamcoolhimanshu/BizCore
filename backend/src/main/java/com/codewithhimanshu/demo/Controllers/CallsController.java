package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.*;
import com.codewithhimanshu.demo.Entity.Calls;
import com.codewithhimanshu.demo.Services.CallsService;

@RequestMapping(value = "/Calls")
@CrossOrigin("*")
@RestController
public class CallsController {
	@Autowired
	private CallsService Service;

	@Value("${projectPath}")
	private String projectPath;

	@PostMapping("")
	public Calls Savedata(@RequestBody Calls data) {
		return Service.Savedata(data);
	}

	@PutMapping("/{id}")
	public Calls update(@RequestBody Calls data, @PathVariable Integer id) {
		return Service.update(data, id);
	}

	@GetMapping("")
	public List<Calls> getdetails() {
		return Service.getdetails();
	}

	@GetMapping("/{id}")
	public Calls getdetailsbyId(@PathVariable Integer id) {
		return Service.getdetailsbyId(id);
	}

	@GetMapping("/by-lead/{leadId}")
	public List<Calls> getByLeadId(@PathVariable Integer leadId) {
		return Service.getByLeadId(leadId);
	}

	@DeleteMapping("/{id}")
	public void delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);
	}
}