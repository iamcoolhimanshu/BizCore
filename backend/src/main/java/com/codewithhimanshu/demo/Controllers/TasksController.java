package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.*;
import com.codewithhimanshu.demo.Entity.Tasks;
import com.codewithhimanshu.demo.Services.TasksService;

@RequestMapping(value = "/Tasks")
@CrossOrigin("*")
@RestController
public class TasksController {
	@Autowired
	private TasksService Service;

	@Value("${projectPath}")
	private String projectPath;

	@PostMapping("")
	public Tasks Savedata(@RequestBody Tasks data) {
		return Service.Savedata(data);
	}

	@PutMapping("/{id}")
	public Tasks update(@RequestBody Tasks data, @PathVariable Integer id) {
		return Service.update(data, id);
	}

	@GetMapping("")
	public List<Tasks> getdetails() {
		return Service.getdetails();
	}

	@GetMapping("/{id}")
	public Tasks getdetailsbyId(@PathVariable Integer id) {
		return Service.getdetailsbyId(id);
	}

	@GetMapping("/by-lead/{leadId}")
	public List<Tasks> getByLeadId(@PathVariable Integer leadId) {
		return Service.getByLeadId(leadId);
	}

	@DeleteMapping("/{id}")
	public void delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);
	}
}